import { config, fields, collection } from '@keystatic/core'

export default config({
  storage: {
    kind: 'github',
    repo: { owner: 'makowskimarek', name: 'stowarzyszenie-razem' },
  },
  ui: { brand: { name: 'RAZEM – Aktualności' } },
  collections: {
    aktualnosci: collection({
      label: 'Aktualności',
      slugField: 'title',
      path: 'content/aktualnosci/*',
      format: { contentField: 'content' },
      schema: {
        title:    fields.slug({ name: { label: 'Tytuł' } }),
        date:     fields.date({ label: 'Data publikacji' }),
        excerpt:  fields.text({ label: 'Krótki opis (widoczny na liście)', multiline: true }),
        image:    fields.image({
          label: 'Zdjęcie (opcjonalne)',
          directory: 'img/aktualnosci',
          publicPath: '/img/aktualnosci/',
        }),
        imageAlt: fields.text({
          label: 'Tekst alternatywny zdjęcia (opis dla osób niewidzących)',
          multiline: true,
          validation: { isRequired: false },
        }),
        content:  fields.markdoc({
          label: 'Treść',
          extension: 'md',
          options: {
            image: { directory: 'img/aktualnosci', publicPath: '/img/aktualnosci/' },
          },
        }),
      },
    }),
  },
})
