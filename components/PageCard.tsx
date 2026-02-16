export default function PageCard({
    title,
    subtitle,
    children,
  }: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
  }) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">
          {title}
        </h1>
  
        {subtitle && (
          <p className="text-center text-gray-500 mb-6">
            {subtitle}
          </p>
        )}
  
        {children}
      </div>
    );
  }
  