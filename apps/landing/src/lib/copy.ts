export type Language = "es" | "en";

export type Role = "tenant" | "host";

interface WidgetRow {
  label: string;
  value: string;
}

interface RoleView {
  tab: string;
  rows: readonly [WidgetRow, WidgetRow, WidgetRow];
  footer: string;
}

interface Room {
  name: string;
  photos: string;
}

interface Stage {
  title: string;
  detail: string;
  footer: string;
}

interface Question {
  question: string;
  answer: string;
}

export interface Copy {
  meta: { title: string; description: string };
  nav: {
    howItWorks: string;
    protections: string;
    yourLease: string;
    faq: string;
    signIn: string;
    languageLabel: string;
  };
  hero: {
    title: string;
    body: string;
    cta: string;
    imageAlt: string;
  };
  widget: {
    home: string;
    badge: string;
    views: Record<Role, RoleView>;
  };
  features: {
    title: string;
    more: string;
    deposit: {
      title: string;
      tenantAgrees: string;
      hostAgrees: string;
      body: string;
    };
    moveIn: {
      title: string;
      label: string;
      date: string;
      rooms: readonly [Room, Room, Room];
    };
    help: {
      title: string;
      body: string;
      imageAlt: string;
    };
  };
  protections: {
    eyebrow: string;
    title: string;
    subtitle: string;
    deposit: {
      tag: string;
      title: string;
      body: string;
      tenant: string;
      held: string;
      host: string;
      caption: string;
    };
    moveIn: {
      tag: string;
      title: string;
      body: string;
      album: string;
      rooms: readonly [string, string, string];
    };
    rent: {
      tag: string;
      title: string;
      body: string;
      months: readonly [string, string, string];
      receipt: string;
      amount: string;
    };
    claims: {
      tag: string;
      title: string;
      body: string;
      tenantSide: string;
      hostSide: string;
      decision: string;
      evidence: string;
    };
  };
  flow: {
    title: string;
    body: string;
    cta: string;
    cardTitle: string;
    stages: readonly [Stage, Stage, Stage];
  };
  faq: {
    title: string;
    subtitle: string;
    items: readonly Question[];
  };
  closing: {
    title: string;
    body: string;
    signInHint: string;
    cta: string;
  };
  footer: {
    explore: string;
    start: string;
    signIn: string;
    listHome: string;
    rights: string;
    languages: string;
  };
}

const es: Copy = {
  meta: {
    title: "Fidu — Alquile en Costa Rica sin pleitos por el depósito",
    description:
      "Su depósito queda guardado en un lugar neutral, la casa se revisa con fotos al entrar y los cobros siguen reglas claras.",
  },
  nav: {
    howItWorks: "Cómo funciona",
    protections: "Protecciones",
    yourLease: "Su alquiler",
    faq: "Preguntas",
    signIn: "Entrar",
    languageLabel: "Cambiar idioma",
  },
  hero: {
    title: "Alquilar en Costa Rica,\nsin pleitos por el depósito",
    body: "Su depósito queda guardado en un lugar neutral, la casa se revisa con fotos el día de entrada y cualquier cobro sigue reglas claras. Si no se ponen de acuerdo, una persona neutral les ayuda a decidir.",
    cta: "Proteger mi alquiler",
    imageAlt: "Pareja recibiendo las llaves de su nueva casa en Costa Rica",
  },
  widget: {
    home: "Casa en Rohrmoser",
    badge: "Protegida",
    views: {
      tenant: {
        tab: "Soy inquilino",
        rows: [
          { label: "Mi depósito", value: "₡450.000" },
          { label: "Fotos de entrada", value: "24 guardadas" },
          { label: "Renta de marzo", value: "Pagada" },
        ],
        footer: "Si hay un desacuerdo, alguien neutral les ayuda",
      },
      host: {
        tab: "Soy anfitrión",
        rows: [
          { label: "Depósito del inquilino", value: "₡450.000" },
          { label: "Inventario de entrada", value: "Confirmado" },
          { label: "Renta de marzo", value: "Recibida" },
        ],
        footer: "Todos los pagos en un solo lugar",
      },
    },
  },
  features: {
    title: "Cada paso del alquiler, más tranquilo",
    more: "Ver cómo funciona",
    deposit: {
      title: "Depósito seguro",
      tenantAgrees: "El inquilino está de acuerdo",
      hostAgrees: "El anfitrión está de acuerdo",
      body: "Nadie puede tomar el depósito por su cuenta. Se devuelve según lo que ustedes acordaron.",
    },
    moveIn: {
      title: "Pruebas del día de entrada.",
      label: "Revisión de entrada",
      date: "1 mar",
      rooms: [
        { name: "Sala", photos: "8 fotos" },
        { name: "Cocina", photos: "9 fotos" },
        { name: "Terraza", photos: "7 fotos" },
      ],
    },
    help: {
      title: "Ayuda cuando no hay acuerdo",
      body: "Cada pago y cada cobro queda anotado. Si no se ponen de acuerdo, una persona neutral revisa las pruebas y decide, antes de pensar en abogados.",
      imageAlt: "Inquilina tomando fotos de un apartamento iluminado el día de entrada",
    },
  },
  protections: {
    eyebrow: "CÓMO LE PROTEGEMOS",
    title: "Cuatro protecciones en cada alquiler",
    subtitle: "Baje para ver cómo cuidamos su depósito, la entrada, la renta y los acuerdos.",
    deposit: {
      tag: "Depósito seguro",
      title: "Su depósito queda guardado en el medio",
      body: "Ni el anfitrión ni Fidu pueden usarlo por su cuenta. Si al final no hay reclamos, vuelve completo al inquilino.",
      tenant: "Inquilino",
      held: "Guardado",
      host: "Anfitrión",
      caption: "Se devuelve según lo acordado al salir",
    },
    moveIn: {
      tag: "Revisión de entrada",
      title: "Fotos del primer día que nadie puede cambiar",
      body: "El anfitrión registra cada espacio con fotos y notas. Usted lo revisa y, si algo no está bien, lo reporta en los primeros días.",
      album: "Inventario de entrada",
      rooms: ["Sala", "Cocina", "Terraza"],
    },
    rent: {
      tag: "Renta",
      title: "Todos los pagos de renta en un solo lugar",
      body: "Pague con tarjeta o por SINPE y suba el comprobante. Cada mes queda anotado para los dos, sin buscar capturas en el chat.",
      months: ["Ene", "Feb", "Mar"],
      receipt: "Comprobante guardado",
      amount: "₡450.000",
    },
    claims: {
      tag: "Reclamos justos",
      title: "Cobros con pruebas y reglas claras",
      body: "Solo se cobran las multas que firmaron en el contrato y los arreglos con fotos y factura. Si no hay acuerdo, una persona neutral revisa todo y decide.",
      tenantSide: "Lo que dice el inquilino",
      hostSide: "Lo que dice el anfitrión",
      decision: "Una decisión justa",
      evidence: "Con pruebas",
    },
  },
  flow: {
    title: "Un depósito claro. Sin sorpresas.",
    body: "Desde que recibe las llaves hasta que entrega la casa, los dos ven lo mismo: cuánto hay guardado, qué se pagó y qué falta. Cada paso queda anotado, así nadie tiene que acordarse de nada ni discutir después.",
    cta: "Proteger mi alquiler",
    cardTitle: "Así avanza su alquiler",
    stages: [
      {
        title: "Día 1 · Entrada y depósito",
        detail: "El depósito queda guardado y la casa se revisa con fotos",
        footer: "Nadie toma el depósito por su cuenta",
      },
      {
        title: "Cada mes · Renta",
        detail: "Cada pago queda anotado con su comprobante",
        footer: "Sin perder comprobantes",
      },
      {
        title: "Al salir · Devolución",
        detail: "Se devuelve según lo acordado o decide alguien neutral",
        footer: "Sin reclamos, vuelve completo",
      },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    subtitle: "Respuestas cortas sobre el depósito, la entrada, la renta y los reclamos.",
    items: [
      {
        question: "¿Dónde queda mi depósito?",
        answer:
          "En un lugar neutral, fuera del alcance del anfitrión y de Fidu. Solo se mueve según las reglas que ustedes aceptaron al empezar el alquiler.",
      },
      {
        question: "¿Se pueden cambiar las fotos de entrada después?",
        answer:
          "No. El inventario de entrada queda guardado con su fecha y no se edita. Si usted encuentra algo, lo reporta en los primeros días y se agrega como nota.",
      },
      {
        question: "¿Cómo pago la renta?",
        answer:
          "Con tarjeta dentro de la app, o por SINPE o transferencia subiendo el comprobante. El anfitrión confirma y el pago queda en el historial de los dos.",
      },
      {
        question: "¿Qué pasa si no estamos de acuerdo al final?",
        answer:
          "Cada reclamo necesita pruebas y nunca puede pasar del monto del depósito. Si no llegan a un acuerdo, una persona neutral de Fidu revisa las fotos, las facturas y los pagos, y decide.",
      },
      {
        question: "¿Necesito saber algo técnico?",
        answer: "No. Entra con su cuenta de Google o con su correo, como en cualquier otra app.",
      },
      {
        question: "¿Cómo empiezo?",
        answer:
          "Si es anfitrión, registre su apartamento e invite al inquilino con un enlace. Si es inquilino, abra la invitación que le envió su anfitrión.",
      },
    ],
  },
  closing: {
    title: "¿Listo para alquilar sin dolores de cabeza?",
    body: "Depósito guardado, entrada con fotos y reglas claras para inquilinos y anfitriones.",
    signInHint: "Entre con Google o con su correo",
    cta: "Proteger mi alquiler",
  },
  footer: {
    explore: "Explorar",
    start: "Empezar",
    signIn: "Entrar",
    listHome: "Registrar mi apartamento",
    rights: "© 2026 Fidu Costa Rica",
    languages: "Idiomas",
  },
};

const en: Copy = {
  meta: {
    title: "Fidu — Rent in Costa Rica without deposit fights",
    description:
      "Your deposit is kept somewhere neutral, the home is checked with photos on move-in day, and every charge follows clear rules.",
  },
  nav: {
    howItWorks: "How it works",
    protections: "Protections",
    yourLease: "Your lease",
    faq: "Questions",
    signIn: "Sign in",
    languageLabel: "Change language",
  },
  hero: {
    title: "Renting in Costa Rica,\nwithout deposit fights",
    body: "Your deposit is kept somewhere neutral, the home is checked with photos on move-in day, and every charge follows clear rules. If you can't agree, a neutral person helps you decide.",
    cta: "Protect my lease",
    imageAlt: "Couple receiving the keys to their new home in Costa Rica",
  },
  widget: {
    home: "Home in Rohrmoser",
    badge: "Protected",
    views: {
      tenant: {
        tab: "I'm a tenant",
        rows: [
          { label: "My deposit", value: "₡450,000" },
          { label: "Move-in photos", value: "24 saved" },
          { label: "March rent", value: "Paid" },
        ],
        footer: "If you disagree, someone neutral helps",
      },
      host: {
        tab: "I'm a host",
        rows: [
          { label: "Tenant's deposit", value: "₡450,000" },
          { label: "Move-in checklist", value: "Confirmed" },
          { label: "March rent", value: "Received" },
        ],
        footer: "Every payment in one place",
      },
    },
  },
  features: {
    title: "Every step of your rental, calmer",
    more: "See how it works",
    deposit: {
      title: "Safe deposit",
      tenantAgrees: "Tenant agrees",
      hostAgrees: "Host agrees",
      body: "Nobody can take the deposit on their own. It's returned based on what you both agreed.",
    },
    moveIn: {
      title: "Move-in day proof.",
      label: "Move-in check",
      date: "Mar 01",
      rooms: [
        { name: "Living room", photos: "8 photos" },
        { name: "Kitchen", photos: "9 photos" },
        { name: "Terrace", photos: "7 photos" },
      ],
    },
    help: {
      title: "Help when you can't agree",
      body: "Every payment and every charge is written down. If you can't agree, a neutral person looks at the proof and decides, before anyone thinks about lawyers.",
      imageAlt: "Tenant taking photos of a bright apartment on move-in day",
    },
  },
  protections: {
    eyebrow: "HOW WE PROTECT YOU",
    title: "Four protections in every lease",
    subtitle: "Scroll to see how we look after your deposit, move-in, rent and agreements.",
    deposit: {
      tag: "Safe deposit",
      title: "Your deposit stays safe in the middle",
      body: "Neither the host nor Fidu can use it on their own. If there are no claims at the end, it goes back to the tenant in full.",
      tenant: "Tenant",
      held: "Kept safe",
      host: "Host",
      caption: "Returned as agreed when you move out",
    },
    moveIn: {
      tag: "Move-in check",
      title: "Day-one photos nobody can change",
      body: "The host records every room with photos and notes. You review it and, if something isn't right, you report it in the first few days.",
      album: "Move-in checklist",
      rooms: ["Living room", "Kitchen", "Terrace"],
    },
    rent: {
      tag: "Rent",
      title: "Every rent payment in one place",
      body: "Pay by card or by SINPE and upload the receipt. Each month is saved for both of you, no more digging through chat screenshots.",
      months: ["Jan", "Feb", "Mar"],
      receipt: "Receipt saved",
      amount: "₡450,000",
    },
    claims: {
      tag: "Fair claims",
      title: "Charges with proof and clear rules",
      body: "Only late fees you signed for and repairs with photos and an invoice can be charged. If you can't agree, a neutral person reviews everything and decides.",
      tenantSide: "Tenant's side",
      hostSide: "Host's side",
      decision: "A fair decision",
      evidence: "With proof",
    },
  },
  flow: {
    title: "One clear deposit. No surprises.",
    body: "From the day you get the keys until you hand them back, you both see the same thing: how much is kept, what's been paid and what's left. Every step is written down, so nobody has to remember anything or argue later.",
    cta: "Protect my lease",
    cardTitle: "How your lease moves along",
    stages: [
      {
        title: "Day 1 · Move-in & deposit",
        detail: "The deposit is kept safe and the home is checked with photos",
        footer: "Nobody takes the deposit alone",
      },
      {
        title: "Every month · Rent",
        detail: "Each payment is saved with its receipt",
        footer: "No more lost receipts",
      },
      {
        title: "Move-out · Return",
        detail: "Returned as agreed, or someone neutral decides",
        footer: "No claims, full refund",
      },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    subtitle: "Short answers about the deposit, move-in, rent and claims.",
    items: [
      {
        question: "Where does my deposit go?",
        answer:
          "Somewhere neutral, out of reach of the host and of Fidu. It only moves according to the rules you both accepted when the lease started.",
      },
      {
        question: "Can the move-in photos be changed later?",
        answer:
          "No. The move-in checklist is saved with its date and can't be edited. If you spot something, you report it in the first few days and it's added as a note.",
      },
      {
        question: "How do I pay rent?",
        answer:
          "By card inside the app, or by SINPE or bank transfer by uploading the receipt. The host confirms it and the payment shows up in both your histories.",
      },
      {
        question: "What if we don't agree at the end?",
        answer:
          "Every claim needs proof and can never be more than the deposit. If you can't reach an agreement, a neutral person at Fidu reviews the photos, invoices and payments, and decides.",
      },
      {
        question: "Do I need to know anything technical?",
        answer: "No. Sign in with your Google account or your email, like any other app.",
      },
      {
        question: "How do I get started?",
        answer:
          "If you're a host, add your apartment and invite your tenant with a link. If you're a tenant, open the invitation your host sent you.",
      },
    ],
  },
  closing: {
    title: "Ready to rent without the headaches?",
    body: "A safe deposit, a photo move-in check and clear rules for tenants and hosts.",
    signInHint: "Sign in with Google or your email",
    cta: "Protect my lease",
  },
  footer: {
    explore: "Explore",
    start: "Get started",
    signIn: "Sign in",
    listHome: "Add my apartment",
    rights: "© 2026 Fidu Costa Rica",
    languages: "Languages",
  },
};

export const COPY: Record<Language, Copy> = { es, en };
