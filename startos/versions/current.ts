import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.23.1:0',
  releaseNotes: {
    en_US: `Updated Documenso to 2.23.1.

- New: recipients can be verified with two-factor codes from an external system
- New: fields can be grouped
- New: admin rules, user filtering and tags in the admin panel
- Fix: cancelled documents no longer appear in the inbox
- Fix: a team can be deleted without transferring its documents

[Full release notes](https://github.com/documenso/documenso/releases/tag/v2.23.0)`,
    es_ES: `Documenso actualizado a 2.23.1.

- Nuevo: los destinatarios pueden verificarse con códigos de dos factores de un sistema externo
- Nuevo: los campos se pueden agrupar
- Nuevo: reglas de administración, filtrado de usuarios y etiquetas en el panel de administración
- Corrección: los documentos cancelados ya no aparecen en la bandeja de entrada
- Corrección: un equipo se puede eliminar sin transferir sus documentos

[Notas completas de la versión](https://github.com/documenso/documenso/releases/tag/v2.23.0)`,
    de_DE: `Documenso auf 2.23.1 aktualisiert.

- Neu: Empfänger können mit Zwei-Faktor-Codes aus einem externen System verifiziert werden
- Neu: Felder lassen sich gruppieren
- Neu: Admin-Regeln, Benutzerfilter und Tags im Admin-Bereich
- Behoben: Abgebrochene Dokumente erscheinen nicht mehr im Posteingang
- Behoben: Ein Team kann gelöscht werden, ohne seine Dokumente zu übertragen

[Vollständige Versionshinweise](https://github.com/documenso/documenso/releases/tag/v2.23.0)`,
    pl_PL: `Zaktualizowano Documenso do wersji 2.23.1.

- Nowość: odbiorców można weryfikować kodami dwuskładnikowymi z zewnętrznego systemu
- Nowość: pola można grupować
- Nowość: reguły administracyjne, filtrowanie użytkowników i tagi w panelu administratora
- Poprawka: anulowane dokumenty nie pojawiają się już w skrzynce odbiorczej
- Poprawka: zespół można usunąć bez przenoszenia jego dokumentów

[Pełne informacje o wydaniu](https://github.com/documenso/documenso/releases/tag/v2.23.0)`,
    fr_FR: `Documenso mis à jour vers 2.23.1.

- Nouveau : les destinataires peuvent être vérifiés par des codes à deux facteurs provenant d’un système externe
- Nouveau : les champs peuvent être regroupés
- Nouveau : règles d’administration, filtrage des utilisateurs et étiquettes dans le panneau d’administration
- Correction : les documents annulés n’apparaissent plus dans la boîte de réception
- Correction : une équipe peut être supprimée sans transférer ses documents

[Notes de version complètes](https://github.com/documenso/documenso/releases/tag/v2.23.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
