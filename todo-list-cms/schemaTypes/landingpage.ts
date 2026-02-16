import type { Rule } from 'sanity';

export default {
  name: 'landingPage',
  title: 'Landing Page',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Título Principal',
      type: 'string',
      validation: (rule: Rule) => rule.required(),
    },
    {
      name: 'description',
      title: 'Descripción',
      type: 'text',
      validation: (rule: Rule) => rule.required(),
    },
    {
      name: 'heroImage',
      title: 'Imagen Principal',
      type: 'image',
      options: {
        hotspot: true // Permite recortar la imagen
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Texto Alternativo',
          description: 'Importante para SEO y accesibilidad'
        }
      ]
    },
    {
      name: 'ctaText',
      title: 'Texto del Call to Action',
      type: 'string',
      validation: (Rule: any) => Rule.required()
    },
    {
      name: 'infoMessages',
      title: 'Mensajes Informativos',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', type: 'string', title: 'Título' },
            { name: 'message', type: 'text', title: 'Mensaje' },
          ],
        },
      ],
    },
  ],
};
