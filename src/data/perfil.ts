/**
 * Fuente única de identidad y contacto de Santino Hickethier.
 * Fuentes: docs/sdd/brief.md §1, §5, §11.1–11.2 y docs/sdd/arquitectura.md.
 * No duplicar estos datos en componentes ni usar la URL vieja de LinkedIn.
 */
export interface Contacto {
  id: "linkedin" | "github" | "x" | "email" | "cv";
  etiqueta: string;
  etiquetaEn: string;
  href: string;
  hrefEn?: string;
  externo: boolean;
}

export const PERFIL = {
  nombre: "Santino Hickethier",
  alternateName: "santinohicke",
  personId: "https://santinohicke.com/#person",
  // Línea de identidad provisoria (brief §5; pendiente de confirmación final de Santino)
  linea:
    "Estudiante de Ingeniería Informática en la UCA. Construyo sistemas de punta a punta: hardware, redes, software e IA.",
  lineaEn:
    "Computer Engineering student at UCA. I build systems end to end: hardware, networks, software, and AI.",
  jobTitle: "Estudiante de Ingeniería Informática",
  jobTitleEn: "Computer Engineering Student",
  email: "santinohick@gmail.com",
  afiliacion: {
    nombre: "Pontificia Universidad Católica Argentina",
    nombreCorto: "UCA",
    facultad: "Facultad de Ingeniería y Ciencias Agrarias",
    url: "https://uca.edu.ar",
  },
  ubicacion: {
    ciudad: "Ciudad Autónoma de Buenos Aires",
    pais: "AR",
  },
  idiomas: ["es", "en"] as const,
  redes: {
    github: "https://github.com/santinohicke",
    linkedin: "https://www.linkedin.com/in/santinohicke",
    x: "https://x.com/santinohicke",
  },
  contactos: [
    {
      id: "linkedin",
      etiqueta: "LinkedIn",
      etiquetaEn: "LinkedIn",
      href: "https://www.linkedin.com/in/santinohicke",
      externo: true,
    },
    {
      id: "github",
      etiqueta: "GitHub",
      etiquetaEn: "GitHub",
      href: "https://github.com/santinohicke",
      externo: true,
    },
    {
      id: "x",
      etiqueta: "X",
      etiquetaEn: "X",
      href: "https://x.com/santinohicke",
      externo: true,
    },
    {
      id: "email",
      etiqueta: "Email",
      etiquetaEn: "Email",
      href: "mailto:santinohick@gmail.com",
      externo: false,
    },
    {
      id: "cv",
      etiqueta: "CV",
      etiquetaEn: "Resume",
      href: "/cv",
      hrefEn: "/en/cv",
      externo: false,
    },
  ] satisfies readonly Contacto[],
} as const;
