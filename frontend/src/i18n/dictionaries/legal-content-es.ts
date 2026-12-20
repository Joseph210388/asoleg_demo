import type { LegalDictionary } from "./types";

export const legalEs: LegalDictionary = {
  common: {
    sectionLabel: "Información legal",
    lastUpdatedLabel: "Última actualización",
    tableOfContentsLabel: "Índice",
    cookiesLinkLabel: "Política de Cookies",
    odrLinkLabel: "plataforma de resolución de litigios en línea de la UE",
    disclaimer:
      "Esta página es una demo preparada para un portfolio. El código completo está en un repositorio privado. Los despachos, abogados, direcciones, teléfonos y correos que se ven son inventados, y este documento es solo un ejemplo sin validez legal: no facilites datos personales reales. Hecho por Joseph Valderrama.",
    relatedTitle: "Documentos relacionados",
  },
  relatedLinks: [
    { document: "privacy", href: "/privacidad", label: "Política de privacidad" },
    { document: "terms", href: "/terminos", label: "Términos y condiciones" },
    { document: "cookies", href: "/cookies", label: "Política de cookies" },
  ],
  documents: {
    privacy: {
      metaTitle: "Política de privacidad",
      metaDescription:
        "Cómo {brand} trata tus datos personales al usar la plataforma de búsqueda y contacto con despachos legales.",
      title: "Política de privacidad",
      lastUpdated: "{lastUpdatedEs}",
      showTableOfContents: true,
      intro:
        "En {brand} respetamos tu privacidad. Esta política explica qué datos personales recogemos, para qué los usamos y cuáles son tus derechos conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).",
      sections: [
        {
          id: "responsable",
          title: "1. Responsable del tratamiento",
          paragraphs: [
            "Responsable: {legalName}, con NIF/CIF {taxId} y domicilio social en {address}, {mercantileRegistry}.",
            "Correo de contacto para privacidad y ejercicio de derechos: {privacyEmail}.",
            "Sitio web: {website}.",
            "{brand} no está obligada a designar un Delegado de Protección de Datos (DPD) conforme al artículo 37 del RGPD en la configuración actual de sus actividades de tratamiento. Para cualquier consulta relacionada con la privacidad puedes dirigirte a {privacyEmail}. Si en el futuro designamos un DPD, actualizaremos esta política con su nombre y datos de contacto.",
          ],
        },
        {
          id: "ambito",
          title: "2. Ámbito de aplicación",
          paragraphs: [
            "Esta política se aplica a los usuarios que navegan por la web pública, se registran como clientes, solicitan información de despachos o se registran como profesionales en la plataforma {brand}.",
            "No regula la relación directa entre un cliente y un despacho una vez que se produce el contacto fuera o dentro de la plataforma; en ese caso, el despacho actúa como responsable independiente de los datos que trate para prestar sus servicios jurídicos.",
          ],
        },
        {
          id: "datos",
          title: "3. Datos que podemos tratar",
          paragraphs: [
            "Según cómo uses el servicio, podemos tratar las siguientes categorías de datos:",
          ],
          bullets: [
            "Datos identificativos y de contacto: nombre, apellidos, correo electrónico y teléfono.",
            "Datos de cuenta: credenciales cifradas, identificador de usuario y preferencias de idioma.",
            "Datos de uso: búsquedas realizadas, favoritos guardados, interacciones con perfiles de despachos y registros técnicos (fecha, IP aproximada, navegador).",
            "Datos de geolocalización aproximada, solo si activas la búsqueda por ubicación en tu dispositivo.",
            "Datos profesionales de despachos y abogados: colegiación, especialidad, datos del bufete, documentación de verificación y facturación de planes de suscripción.",
            "Comunicaciones que nos envíes por formularios de contacto, soporte o solicitud de verificación.",
          ],
        },
        {
          id: "finalidades",
          title: "4. Finalidades y bases legales",
          paragraphs: [
            "Tratamos tus datos únicamente cuando existe una base legal. Las principales finalidades son:",
          ],
          bullets: [
            "Prestar el servicio de la plataforma (crear cuenta, iniciar sesión, guardar favoritos, mostrar resultados de búsqueda): ejecución del contrato o medidas precontractuales (art. 6.1.b RGPD).",
            "Gestionar el alta y verificación de profesionales y planes de suscripción: ejecución del contrato y cumplimiento de obligaciones legales.",
            "Mejorar la seguridad, prevenir abusos y mantener el funcionamiento técnico: interés legítimo (art. 6.1.f RGPD).",
            "Analítica interna agregada de uso de la plataforma para despachos con planes que la incluyen: ejecución del contrato o interés legítimo, según el caso.",
            "Atender consultas y ejercicio de derechos: cumplimiento de obligación legal e interés legítimo.",
            "Envío de comunicaciones comerciales, solo si las aceptas expresamente: consentimiento (art. 6.1.a RGPD).",
          ],
        },
        {
          id: "destinatarios",
          title: "5. Destinatarios y encargados",
          paragraphs: [
            "No vendemos tus datos personales. Podemos comunicarlos a proveedores que nos prestan servicios necesarios, siempre con contratos que garanticen confidencialidad y seguridad.",
            "Cuando un cliente contacta con un despacho a través de la plataforma, los datos necesarios para esa comunicación pueden ponerse a disposición del despacho, que será responsable del tratamiento posterior.",
            "Los mensajes que un cliente envía a un despacho por el chat de la plataforma se guardan cifrados. Mientras ningún abogado haya atendido la consulta, pueden leerla los abogados del despacho con esa especialidad y el responsable del despacho. Una vez atendida, pueden leerla el abogado que la atiende y el responsable del despacho. Si la consulta se transfiere o la retoma otro abogado, este ve la consulta inicial y los mensajes posteriores.",
            "Los abogados de un mismo despacho pueden escribirse entre sí por la plataforma. Esos mensajes se guardan cifrados y solo se muestran a sus dos participantes, mientras ambos formen parte del equipo; no se muestran al responsable del despacho.",
            "También podremos comunicar datos cuando exista obligación legal o requerimiento de autoridad competente.",
          ],
        },
        {
          id: "proveedores",
          title: "6. Proveedores y tecnologías",
          paragraphs: [
            "Para mayor transparencia, estas son las principales tecnologías y proveedores que intervienen en el funcionamiento de {brand} en la fase actual del proyecto:",
          ],
          bullets: [
            "Alojamiento del frontend web: {hostingFrontend}.",
            "API y lógica de negocio: {hostingApi}.",
            "Base de datos: {database}.",
            "Autenticación y seguridad de accesos: {auth}.",
            "Mapas y geolocalización en búsqueda: {maps}.",
            "Tipografías e iconos: {fonts}.",
            "Analítica de uso de la plataforma: {analytics}.",
            "Correo electrónico transaccional: {emailProvider}.",
            "Pagos de suscripciones profesionales: {paymentsProvider}.",
          ],
        },
        {
          id: "transferencias",
          title: "7. Transferencias internacionales",
          paragraphs: [
            "Nuestro objetivo es que los proveedores traten los datos dentro del Espacio Económico Europeo. Si algún proveedor opera fuera del EEE (por ejemplo, al cargar recursos de Google Fonts), exigiremos garantías adecuadas cuando sea legalmente necesario (cláusulas contractuales tipo, decisiones de adecuación u otras medidas reconocidas por el RGPD).",
          ],
        },
        {
          id: "conservacion",
          title: "8. Plazos de conservación",
          paragraphs: [
            "Conservamos los datos durante el tiempo necesario para las finalidades indicadas y conforme a los siguientes criterios orientativos:",
          ],
          bullets: [
            "Datos de cuenta y perfil: mientras mantengas la cuenta activa y, tras la baja, hasta 3 años adicionales para atender posibles reclamaciones civiles o contractuales.",
            "Registros técnicos y de seguridad (logs de acceso, IP, eventos): 12 meses, salvo obligación legal distinta.",
            "Comunicaciones comerciales basadas en consentimiento: hasta que retires el consentimiento o solicites la baja.",
            "Datos de facturación y suscripciones profesionales: 5 años desde la última operación, por obligaciones de la normativa tributaria y mercantil.",
            "Documentación de verificación de despachos: durante la relación contractual y el plazo de prescripción aplicable.",
          ],
        },
        {
          id: "derechos",
          title: "9. Tus derechos",
          paragraphs: [
            "Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a {privacyEmail}, indicando tu identidad y el derecho que deseas ejercer.",
            "Responderemos a tu solicitud en el plazo máximo de un mes desde su recepción, prorrogable a dos meses adicionales cuando sea necesario por la complejidad o el número de solicitudes, conforme al artículo 12 del RGPD.",
            "Si diste tu consentimiento para alguna finalidad, puedes retirarlo en cualquier momento sin afectar a la licitud del tratamiento previo.",
            "Tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es) si consideras que no hemos tratado tus datos correctamente.",
          ],
        },
        {
          id: "menores",
          title: "10. Menores de edad",
          paragraphs: [
            "La plataforma no está dirigida a menores de 14 años. Si eres menor de edad, necesitas autorización de tu padre, madre o tutor para registrarte. Si detectamos datos de menores sin autorización válida, los eliminaremos.",
          ],
        },
        {
          id: "seguridad",
          title: "11. Seguridad y cookies",
          paragraphs: [
            "Aplicamos medidas técnicas y organizativas razonables para proteger tus datos (control de accesos, cifrado en tránsito HTTPS, contraseñas almacenadas mediante funciones de hash seguras, etc.). Ningún sistema es 100 % infalible; te recomendamos usar contraseñas robustas y no compartir tus credenciales.",
            "Para información detallada sobre el uso de cookies, almacenamiento local y tecnologías similares, consulta nuestra {{cookiesLink}}.",
          ],
        },
        {
          id: "cambios",
          title: "12. Cambios en esta política",
          paragraphs: [
            "Podemos actualizar esta política para reflejar cambios legales o nuevas funcionalidades. Publicaremos la versión vigente en {website} e indicaremos la fecha de actualización. Si los cambios son relevantes, te lo comunicaremos por medios razonables.",
          ],
        },
      ],
    },
    terms: {
      metaTitle: "Términos y condiciones",
      metaDescription:
        "Condiciones de uso de la plataforma {brand} para clientes y profesionales legales.",
      title: "Términos y condiciones de uso",
      lastUpdated: "{lastUpdatedEs}",
      showTableOfContents: true,
      intro:
        "Estos términos regulan el acceso y uso del sitio web y los servicios ofrecidos por {brand}, de conformidad con la legislación española aplicable, incluida la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI-CE). Al registrarte o utilizar la plataforma, declaras haberlos leído y aceptado.",
      sections: [
        {
          id: "titular",
          title: "1. Titular del servicio",
          paragraphs: [
            "Titular del sitio web y del servicio: {legalName}, con NIF/CIF {taxId} y domicilio social en {address}, {mercantileRegistry}.",
            "Representante: {legalRepresentative}.",
            "Contacto: {supportEmail}. Sitio web: {website}.",
            "De conformidad con la LSSI-CE, la información anterior identifica al prestador del servicio de la sociedad de la información.",
          ],
        },
        {
          id: "objeto",
          title: "2. Objeto y naturaleza del servicio",
          paragraphs: [
            "{brand} es una plataforma digital que facilita la búsqueda de despachos y profesionales del derecho por especialidad y ubicación, y herramientas para que los despachos publiquen su perfil y gestionen su presencia.",
            "{{highlight}}Importante: {brand} actúa como intermediario tecnológico. No prestamos asesoramiento jurídico ni representación legal. La relación profesional se establece directamente entre el cliente y el despacho elegido. {brand} no garantiza el resultado de ningún asunto legal.",
          ],
        },
        {
          id: "registro",
          title: "3. Registro y cuentas",
          paragraphs: [
            "Para determinadas funciones (favoritos, área de cliente, panel profesional) debes crear una cuenta con información veraz y mantenerla actualizada.",
            "Eres responsable de la confidencialidad de tus credenciales y de toda actividad realizada desde tu cuenta.",
            "Podemos suspender o cancelar cuentas que incumplan estos términos, proporcionen datos falsos o utilicen la plataforma de forma abusiva.",
          ],
        },
        {
          id: "uso-permitido",
          title: "4. Uso permitido",
          paragraphs: ["Te comprometes a utilizar la plataforma de forma lícita y conforme a estos términos."],
          bullets: [
            "Buscar despachos y contactar con fines legítimos.",
            "Publicar información veraz si eres un profesional o despacho registrado.",
            "Respetar la legislación aplicable, la deontología profesional y los derechos de terceros.",
          ],
        },
        {
          id: "uso-prohibido",
          title: "5. Usos prohibidos",
          paragraphs: ["Queda prohibido, entre otros:"],
          bullets: [
            "Suplantar identidades o registrar datos de terceros sin autorización.",
            "Publicar contenido difamatorio, engañoso, discriminatorio o que vulnere derechos de propiedad intelectual.",
            "Intentar acceder sin autorización a sistemas, cuentas o datos de otros usuarios.",
            "Utilizar robots, scraping masivo o técnicas que degraden el servicio.",
            "Usar la plataforma para actividades ilícitas o para captar datos con fines no autorizados.",
          ],
        },
        {
          id: "contenido-terceros",
          title: "6. Contenido de despachos y terceros",
          paragraphs: [
            "Los perfiles, textos, logotipos y datos publicados por despachos son responsabilidad de quien los aporta. {brand} puede revisar o retirar contenido que incumpla la ley o estos términos, sin perjuicio de otras acciones.",
          ],
        },
        {
          id: "verificacion",
          title: "7. Verificación de profesionales",
          paragraphs: [
            "El sello de verificación de {brand} acredita únicamente que el profesional o despacho ha aportado documentación de colegiación válida en el momento de la revisión administrativa.",
            "No implica supervisión continua de su actividad profesional, evaluación de su idoneidad para un caso concreto ni garantía de resultado. {brand} se reserva el derecho a retirar dicho sello si se detectan irregularidades, documentación caducada o incumplimientos de estos términos.",
          ],
        },
        {
          id: "resenas",
          title: "8. Reseñas y valoraciones",
          paragraphs: [
            "{brand} dispone o podrá disponer de un sistema de valoraciones de despachos por parte de usuarios registrados. Las reseñas deben basarse en experiencias reales, ser veraces y respetuosas.",
            "Moderamos las valoraciones antes o después de su publicación y podemos retirar contenido ofensivo, falso, difamatorio o que vulnere derechos de terceros.",
            "Los despachos valorados podrán solicitar la revisión de una reseña y, cuando la plataforma lo permita, publicar una respuesta pública. La publicación de reseñas falsas o malintencionadas puede conllevar la eliminación del contenido y la suspensión de la cuenta infractora.",
          ],
        },
        {
          id: "suscripciones",
          title: "9. Planes de suscripción para profesionales",
          paragraphs: [
            "Los despachos pueden contratar planes con funcionalidades adicionales (destacados, analítica, etc.). Precios, duración y condiciones específicas se mostrarán antes de la contratación.",
            "Salvo indicación contraria en el plan contratado, los pagos recurrentes se renovarán automáticamente hasta su cancelación.",
          ],
          bullets: [
            "Cancelación: el despacho podrá cancelar su plan comunicándolo con al menos 7 días de antelación al siguiente período de facturación, a través del panel profesional o por escrito a {supportEmail}.",
            "Reembolsos: salvo error imputable a {brand} o derecho de desistimiento legalmente aplicable (Real Decreto Legislativo 1/2007, de consumidores y usuarios), no se realizarán reembolsos por períodos ya iniciados o servicios ya prestados.",
            "Cambios de precio: {brand} notificará modificaciones de tarifas con un mínimo de 30 días de antelación. Si no aceptas el nuevo precio, podrás cancelar antes de que entre en vigor.",
            "Cese del servicio: si {brand} discontinuara un plan o la plataforma de forma definitiva, procurará avisar con antelación razonable y, cuando corresponda, ofrecer alternativas o el prorrateo de importes no disfrutados según la normativa aplicable.",
            "Derechos de consumidor: cuando el contratante tenga la condición de consumidor o usuario, se aplicarán las garantías imperativas del TRLGDCU.",
          ],
        },
        {
          id: "propiedad-intelectual",
          title: "10. Propiedad intelectual",
          paragraphs: [
            "El diseño, marca, software y contenidos propios de {brand} están protegidos por la legislación de propiedad intelectual e industrial. No está permitida su reproducción o explotación sin autorización.",
            "Los despachos conceden a {brand} una licencia no exclusiva para mostrar el contenido que publiquen en la plataforma con la finalidad de prestar el servicio.",
          ],
        },
        {
          id: "ia",
          title: "11. Contenido generado o asistido por inteligencia artificial",
          paragraphs: [
            "En la fase actual, {brand} no utiliza sistemas de inteligencia artificial para generar automáticamente contenido visible al público en perfiles o resultados de búsqueda.",
            "Si en el futuro se implementan funcionalidades asistidas por IA (por ejemplo, resúmenes de perfiles o sugerencias de búsqueda), se informará previamente en estos términos y se indicará de forma clara cuando un contenido haya sido generado o asistido por dichos sistemas.",
          ],
        },
        {
          id: "responsabilidad",
          title: "12. Limitación de responsabilidad y fuerza mayor",
          paragraphs: [
            "La plataforma se ofrece «tal cual», dentro de las mejoras razonables que podamos implementar. No garantizamos disponibilidad ininterrumpida ni ausencia total de errores.",
            "{brand} no será responsable de daños derivados de la relación entre cliente y despacho, de decisiones jurídicas adoptadas por profesionales externos ni de contenidos aportados por terceros, salvo que la ley imperativa disponga lo contrario.",
            "{brand} no será responsable por incumplimientos causados por circunstancias ajenas a su control razonable, incluyendo fallos de infraestructura de terceros, ciberataques, desastres naturales, conflictos laborales o decisiones gubernamentales (fuerza mayor).",
            "Nada en estos términos limita derechos irrenunciables que te correspondan como consumidor.",
          ],
        },
        {
          id: "enlaces",
          title: "13. Enlaces externos",
          paragraphs: [
            "La plataforma puede incluir enlaces a sitios de terceros. No controlamos su contenido ni sus prácticas de privacidad; el acceso es bajo tu responsabilidad.",
          ],
        },
        {
          id: "modificaciones",
          title: "14. Modificaciones",
          paragraphs: [
            "Podemos actualizar estos términos. La versión publicada en el sitio web prevalecerá. Si los cambios afectan de forma sustancial a usuarios registrados, procuraremos informarte con antelación razonable.",
          ],
        },
        {
          id: "ley-aplicable",
          title: "15. Ley aplicable, jurisdicción y resolución de litigios",
          paragraphs: [
            "Estos términos se rigen por la legislación española. Para consumidores residentes en la UE, se respetarán las normas imperativas de su país de residencia.",
            "Salvo norma imperativa en contrario, las partes se someten a los juzgados y tribunales del domicilio del consumidor o, para usuarios profesionales, del domicilio de {legalName} indicado en el apartado 1.",
            "Conforme al Reglamento (UE) 524/2013, si eres consumidor de la Unión Europea puedes acceder a la {{odrLink}}.",
          ],
        },
      ],
    },
    cookies: {
      metaTitle: "Política de cookies",
      metaDescription:
        "Información sobre cookies y tecnologías similares utilizadas en {brand}.",
      title: "Política de cookies y tecnologías similares",
      lastUpdated: "{lastUpdatedEs}",
      showTableOfContents: true,
      intro:
        "Esta política explica qué son las cookies, qué tecnologías similares usa {brand}, cómo gestionamos tu consentimiento y cómo puedes revocarlo. Se complementa con nuestra Política de privacidad.",
      sections: [
        {
          id: "que-son",
          title: "1. ¿Qué son las cookies y el almacenamiento local?",
          paragraphs: [
            "Las cookies son pequeños archivos que un sitio web guarda en tu navegador. También usamos tecnologías similares como el almacenamiento local del navegador (localStorage) y el almacenamiento de sesión (sessionStorage) para recordar preferencias o mantener tu sesión.",
            "Algunas son estrictamente necesarias para que el sitio funcione; otras requieren tu consentimiento previo según la normativa europea (Directiva ePrivacy, LSSI y RGPD).",
          ],
        },
        {
          id: "categorias",
          title: "2. Categorías y banner de consentimiento",
          paragraphs: [
            "Al entrar por primera vez verás un banner que te permite aceptar todas las cookies, rechazar las opcionales o configurarlas por categorías. Hasta que elijas, solo activamos las estrictamente necesarias.",
            "Categorías actuales:",
          ],
          bullets: [
            "Necesarias: sesión de usuario, seguridad y registro de tu elección de cookies.",
            "Funcionales: idioma preferido y bufetes favoritos guardados en tu navegador.",
            "Terceros (mapas): tiles de OpenStreetMap para la búsqueda y visualización en mapa.",
            "Analítica o marketing: no utilizamos cookies publicitarias ni Google Analytics en la fase actual.",
          ],
        },
        {
          id: "detalle",
          title: "3. Tabla de cookies y almacenamiento",
          paragraphs: ["Detalle de las tecnologías más relevantes en la configuración actual:"],
          table: {
            headers: ["Nombre", "Tipo", "Finalidad", "Duración", "Proveedor"],
            rows: [
              {
                name: "asoleg_cliente_token",
                type: "Necesaria",
                purpose: "Mantener la sesión del cliente",
                duration: "Persistente hasta cierre de sesión",
                provider: "{brand}",
              },
              {
                name: "asoleg_profesional_token",
                type: "Necesaria",
                purpose: "Acceso al portal profesional",
                duration: "Sesión del navegador",
                provider: "{brand}",
              },
              {
                name: "asoleg_admin_token",
                type: "Necesaria",
                purpose: "Acceso al panel de administración",
                duration: "Sesión o persistente si activas «Recordarme»",
                provider: "{brand}",
              },
              {
                name: "asoleg-cookie-consent",
                type: "Necesaria",
                purpose: "Guardar tus preferencias de cookies",
                duration: "12 meses",
                provider: "{brand}",
              },
              {
                name: "asoleg-portfolio-notice",
                type: "Necesaria",
                purpose: "Recordar que ya viste el aviso de proyecto de portfolio",
                duration: "Persistente hasta borrado",
                provider: "{brand}",
              },
              {
                name: "asoleg-locale",
                type: "Funcional",
                purpose: "Recordar el idioma elegido",
                duration: "12 meses (solo si aceptas funcionales)",
                provider: "{brand}",
              },
              {
                name: "asoleg.bufete-favorites",
                type: "Funcional",
                purpose: "Lista de bufetes favoritos",
                duration: "Persistente hasta borrado (solo si aceptas funcionales)",
                provider: "{brand}",
              },
              {
                name: "OSM map tiles",
                type: "Terceros",
                purpose: "Visualización de mapas en búsqueda y favoritos",
                duration: "Sesión / caché del navegador",
                provider: "OpenStreetMap",
              },
            ],
          },
        },
        {
          id: "tipografias",
          title: "4. Tipografías e iconos (sin peticiones a Google)",
          paragraphs: [
            "Las tipografías Inter y Newsreader se sirven desde nuestro propio dominio mediante Next.js (sin descargas en tiempo real desde Google). Los iconos Material Symbols se alojan en nuestros servidores mediante paquete local (@fontsource), por lo que no enviamos tu IP a Google Fonts al cargar la interfaz.",
          ],
        },
        {
          id: "base-legal",
          title: "5. Base legal",
          paragraphs: [
            "Las cookies estrictamente necesarias se utilizan en base al interés legítimo y la excepción de almacenamiento estrictamente necesario del artículo 5.3 de la Ley 34/2002 (LSSI), en la medida aplicable.",
            "Las cookies funcionales y de terceros (mapas) solo se activan tras tu consentimiento previo a través del banner o del panel de preferencias.",
          ],
        },
        {
          id: "gestionar",
          title: "6. Cómo gestionar o revocar el consentimiento",
          paragraphs: [
            "Puedes retirar o modificar tu consentimiento en cualquier momento con el mismo facilidad con que lo diste, usando el enlace «Gestionar mis preferencias de cookies» en el pie de página del sitio.",
            "También puedes configurar tu navegador para bloquear o eliminar cookies y datos de sitios. Ten en cuenta que bloquear las necesarias puede impedir el inicio de sesión.",
            "Para cerrar sesión o borrar favoritos, usa las opciones de la plataforma o elimina los datos del sitio desde la configuración del navegador.",
            "Rutas habituales: Chrome / Edge / Opera → Configuración → Privacidad y seguridad; Firefox → Ajustes → Privacidad y seguridad; Safari → Preferencias → Privacidad.",
          ],
        },
        {
          id: "mas-info",
          title: "7. Más información",
          paragraphs: [
            "Para dudas sobre privacidad o cookies: {privacyEmail}.",
            "Consulta también nuestra Política de privacidad para conocer el tratamiento completo de tus datos personales.",
            "OpenStreetMap puede tratar datos técnicos conforme a su propia política: https://wiki.openstreetmap.org/wiki/Privacy_Policy",
          ],
        },
      ],
    },
  },
};
