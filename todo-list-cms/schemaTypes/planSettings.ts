export default {
    name: 'planSettings',
    title: 'Configuración de Planes',
    type: 'document',
    fields: [
      {
        name: 'freeTaskLimit',
        title: 'Límite Numérico de Tareas Gratis',
        type: 'number',
        validation: (Rule: any) => Rule.required().min(1).max(100),
        initialValue: 5
      },
      {
        name: 'freePlanName',
        title: 'Nombre del Plan Gratuito',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'freePlanLimitText',
        title: 'Texto del Límite',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'premiumPlanName',
        title: 'Nombre del Plan Premium',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'premiumPlanFeatures',
        title: 'Características Premium',
        type: 'array',
        of: [{type: 'string'}]
      }
    ]
  }