export default {
    name: 'systemMessages',
    title: 'Mensajes del Sistema',
    type: 'document',
    fields: [
      {
        name: 'limitReachedMessage',
        title: 'Mensaje de Límite Alcanzado',
        type: 'text',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'paymentSuccessMessage',
        title: 'Mensaje de Pago Exitoso',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'paymentCanceledMessage',
        title: 'Mensaje de Pago Cancelado',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      },
      {
        name: 'errorGenericMessage',
        title: 'Mensaje de Error Genérico',
        type: 'string',
        validation: (Rule: any) => Rule.required()
      }
    ]
  }