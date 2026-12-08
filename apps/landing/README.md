# landing — sitio público

Next.js + TypeScript + Tailwind, con GSAP para las animaciones. La marca pública es **Fidu**. El diseño sale del proyecto de Stitch "Domi Motion Rental Landing Page".

| Carpeta | Qué va aquí |
|---|---|
| `src/app/` | Página de inicio, estilos globales y tema (colores, letras, espacios). |
| `src/components/` | Secciones de la landing y componentes básicos en `ui/`. |
| `src/lib/` | Textos en español e inglés, idioma activo, animaciones y enlaces. |
| `public/` | Fotos e ícono. |

No hay marketplace de apartamentos. Todos los botones llevan a la `app`; el inquilino llega por la invitación del anfitrión. Los textos no usan palabras técnicas ni de cripto.

## Correr en local

```bash
cp .env.example .env.local
npm run dev -w @domi/landing
```

Abre en `http://localhost:3001`. `NEXT_PUBLIC_APP_URL` es la dirección de la `app` a la que llevan los botones.
