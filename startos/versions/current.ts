import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.23.1:1',
  releaseNotes: {
    en_US:
      'Other services on this server, such as StartEquity, can connect to Documenso with a task, with no API key to copy.',
    es_ES:
      'Otros servicios de este servidor, como StartEquity, pueden conectarse a Documenso con una tarea, sin copiar ninguna clave de API.',
    de_DE:
      'Andere Dienste auf diesem Server, etwa StartEquity, können sich über eine Aufgabe mit Documenso verbinden, ohne dass du einen API-Schlüssel kopieren musst.',
    pl_PL:
      'Inne usługi na tym serwerze, np. StartEquity, mogą połączyć się z Documenso przez zadanie, bez kopiowania klucza API.',
    fr_FR:
      'D’autres services de ce serveur, comme StartEquity, peuvent se connecter à Documenso par une tâche, sans clé API à copier.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
