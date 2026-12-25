import { type T, z } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { databaseUrl, documensoWorkdir } from '../utils'

const { InputSpec, Value } = sdk

const eligibleTeams = `{
  organisation: {
    owner: {
      disabled: false,
      NOT: [
        { email: { startsWith: 'serviceaccount@' } },
        { email: { startsWith: 'deleted-account@' } },
      ],
    },
  },
}`

// Leaves out the accounts Documenso keeps for itself.
const listTeamsScript = `
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
prisma.team
  .findMany({
    where: ${eligibleTeams},
    orderBy: { id: 'asc' },
    select: { id: true, name: true, organisation: { select: { name: true, owner: { select: { email: true } } } } },
  })
  .then((teams) => process.stdout.write(JSON.stringify(teams)))
  .finally(() => prisma.$disconnect())
  .catch((e) => { console.error(e); process.exit(1) })
`

// Documenso stores only a key's SHA-512, as its own token creation does.
const connectScript = `
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const { TOKEN_NAME: name, DIGEST: token, REPLACED, TEAM_ID } = process.env
prisma
  .$transaction(async (tx) => {
    const team = await tx.team.findFirstOrThrow({
      where: { id: Number(TEAM_ID), ...${eligibleTeams} },
      select: { id: true, organisation: { select: { ownerUserId: true } } },
    })
    await tx.apiToken.deleteMany({ where: { token: { in: REPLACED.split(',') } } })
    await tx.apiToken.create({
      data: { name, token, teamId: team.id, userId: team.organisation.ownerUserId },
    })
  })
  .finally(() => prisma.$disconnect())
  .catch((e) => { console.error(e); process.exit(1) })
`

async function runScript(
  effects: T.Effects,
  script: string,
  env: Record<string, string> = {},
) {
  const password = await storeJson.read((s) => s.postgresPassword).once()
  if (!password) throw new Error('store.json not found')
  const { stdout } = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'documenso' },
    null,
    'connect-app',
    (sub) =>
      sub.execFail(['node', '-e', script], {
        cwd: documensoWorkdir,
        env: { ...env, NEXT_PRIVATE_DATABASE_URL: databaseUrl(password) },
      }),
  )
  return String(stdout)
}

const teamRows = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    organisation: z.object({
      name: z.string(),
      owner: z.object({ email: z.string() }),
    }),
  }),
)

const lockedRequest = i18n('Keep the value supplied by the requesting service.')

const prefilled = (prefill: unknown) =>
  z
    .looseObject({
      packageId: z.string().optional(),
      digest: z.string().optional(),
    })
    .catch({})
    .parse(prefill ?? {})

const digestValidator = z.string().regex(/^[0-9a-f]{128}$/)

const inputSpec = InputSpec.of({
  packageId: Value.dynamicHidden(({ prefill }) =>
    z
      .string()
      .min(1)
      .refine((id) => id === prefilled(prefill).packageId, lockedRequest),
  ),
  name: Value.text({
    name: i18n('App'),
    description: i18n('The service on this server that asks for access.'),
    required: true,
    default: null,
    maxLength: 50,
  }),
  digest: Value.dynamicHidden(({ prefill }) =>
    digestValidator.refine(
      (digest) => digest === prefilled(prefill).digest,
      lockedRequest,
    ),
  ),
  team: Value.dynamicSelect(async ({ effects }) => {
    const teams = teamRows.parse(
      JSON.parse(await runScript(effects, listTeamsScript)),
    )
    return {
      name: i18n('Team'),
      description: i18n(
        'The team whose documents and templates the service works with.',
      ),
      default: teams.length === 1 ? String(teams[0].id) : null,
      values: Object.fromEntries(
        teams.map(({ id, name, organisation }) => [
          String(id),
          `${name} (${organisation.name}, ${organisation.owner.email}, ID ${id})`,
        ]),
      ),
    }
  }),
})

export const connectApp = sdk.Action.withInput(
  'connect-app',

  async () => ({
    name: i18n('Connect an App'),
    description: i18n(
      'Give another service on this server access to Documenso’s API, with a key that service generated.',
    ),
    warning: i18n(
      'The service will be able to read and change the team’s documents and templates through Documenso’s API.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'hidden',
    access: 'user',
  }),

  inputSpec,

  async ({ prefill }) => prefill ?? null,

  async ({ effects, input: { packageId, name, digest, team } }) => {
    const apps = (await storeJson.read((s) => s.connectedApps).once()) ?? {}
    if (
      Object.entries(apps).some(
        ([id, digests]) => id !== packageId && digests.includes(digest),
      )
    )
      throw new Error(i18n('Another app already uses this key.'))
    const digests = [...new Set([...(apps[packageId] ?? []), digest])]
    // Recorded before the token exists, so an interrupted run never leaves one unaccounted for.
    await storeJson.merge(effects, { connectedApps: { [packageId]: digests } })
    await runScript(effects, connectScript, {
      TOKEN_NAME: name,
      DIGEST: digest,
      REPLACED: digests.join(','),
      TEAM_ID: team,
    })
    await storeJson.merge(effects, {
      connectedApps: { [packageId]: [digest] },
    })
    return null
  },
)

/** One-shot task options for a service on this server that asks for API access with a long random key it generated. The task carries only the key's digest. */
export function connectAppTask(
  packageId: T.PackageId,
  { name, key }: { name: string; key: string },
) {
  const digest = createHash('sha512').update(key).digest('hex')
  return {
    input: {
      kind: 'partial' as const,
      set: { name, packageId, digest },
      accept: [{ packageId, digest }],
    },
    when: { condition: 'input-not-matches' as const, once: true },
  }
}
