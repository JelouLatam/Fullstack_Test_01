import { Link } from "react-router-dom";
import {
  FiHelpCircle,
  FiBell,
  FiUser,
  FiBook,
} from "react-icons/fi";

interface QuickLink {
  title: string;
  description: string;
  icon: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
}

export const QuickLinks = () => {
  const links: QuickLink[] = [
    {
      title: "Configuración de Usuario",
      description: "Gestiona tu perfil y preferencias.",
      icon: <FiUser className="w-5 h-5" />,
      to: "/settings",
    },
    {
      title: "Centro de Ayuda",
      description: "Preguntas frecuentes y soporte técnico.",
      icon: <FiHelpCircle className="w-5 h-5" />,
      to: "/help",
    },
    {
      title: "Notificaciones",
      description: "Configura tus alertas y recordatorios.",
      icon: <FiBell className="w-5 h-5" />,
      to: "/notifications",
    },
    {
      title: "Documentación",
      description: "Guías y tutoriales paso a paso.",
      icon: <FiBook className="w-5 h-5" />,
      href: "https://docs.example.com",
    },
  ];

  const iconColors = [
    "bg-purple-100 text-purple-600",
    "bg-blue-100 text-blue-600",
    "bg-yellow-100 text-yellow-600",
    "bg-pink-100 text-pink-600",
  ];

  const renderLink = (link: QuickLink, index: number) => {
    const content = (
      <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors group">
        <div
          className={`p-2.5 rounded-full ${iconColors[index % iconColors.length]} flex-shrink-0 transition-transform group-hover:scale-110`}
        >
          {link.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 group-hover:text-[#4F7C82] transition-colors">
            {link.title}
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">{link.description}</p>
        </div>
      </div>
    );

    if (link.onClick) {
      return (
        <button
          key={link.title}
          onClick={link.onClick}
          className="w-full text-left"
        >
          {content}
        </button>
      );
    }

    if (link.href) {
      return (
        <a
          key={link.title}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full"
        >
          {content}
        </a>
      );
    }

    return (
      <Link key={link.title} to={link.to || "#"} className="block w-full">
        {content}
      </Link>
    );
  };

  return (
    <div className="bg-white rounded-xl border border-[#D7D7D6] hover:border-[#4FAFC3]/30 transition-all duration-200 overflow-hidden">
      <div className="p-5 border-b border-[#D7D7D6]">
        <h2 className="text-base font-bold text-gray-900">Enlaces Rápidos</h2>
      </div>
      <div className="divide-y divide-[#D7D7D6]">
        {links.map((link, index) => (
          <div key={link.title}>{renderLink(link, index)}</div>
        ))}
      </div>
    </div>
  );
};

