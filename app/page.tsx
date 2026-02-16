import { getLandingPageContent } from '@/lib/sanity/queries'
import { urlFor } from '@/lib/sanity/image'
import Link from 'next/link'
import Image from 'next/image'

export default async function HomePage() {
  const content = await getLandingPageContent()

  // Valores por defecto
  const title = content?.title || 'Gestiona tus tareas de forma simple'
  const description = content?.description || 'Organiza tu día a día con nuestra aplicación'
  const ctaText = content?.ctaText || 'Comenzar gratis'
  
  // Construir URL de la imagen si existe
  const imageUrl = content?.heroImage 
    ? urlFor(content.heroImage).width(800).height(600).url()
    : null

  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl text-center">
        {/* Mostrar imagen si existe */}
        {imageUrl && (
          <div className="mb-8 flex justify-center">
            <Image
              src={imageUrl}
              alt={content?.heroImage?.alt || title}
              width={800}
              height={600}
              className="rounded-lg shadow-xl"
              priority
            />
          </div>
        )}
        
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          {title}
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          {description}
        </p>
        <Link
          href="/sign-up"
          className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 inline-block"
        >
          {ctaText}
        </Link>

        {content?.infoMessages && content.infoMessages.length > 0 && (
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            {content.infoMessages.map((msg: any, i: number) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="font-bold text-lg mb-2">{msg.title}</h3>
                <p className="text-gray-600">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}