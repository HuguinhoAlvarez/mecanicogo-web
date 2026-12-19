import { supabase } from './supabaseCliente.js';
async function comprimirINE(file, maxWidth = 1200, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Error al comprimir imagen'));
            resolve(new File([blob], `ine_${Date.now()}.jpg`, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}
async function cargarMecanicos() {
  const contenedor = document.getElementById('lista-talleres');

  const { data, error } = await supabase
    .from('mechanics')
    .select('*');

  if (error) {
    console.error('❌ Hubo un error:', error);
    contenedor.innerHTML = '<p class="text-red-400 col-span-full text-center">Error al cargar los talleres.</p>';
    return;
  }

  if (!data || data.length === 0) {
    contenedor.innerHTML = '<p class="text-slate-400 col-span-full text-center">Aún no hay talleres registrados.</p>';
    return;
  }

  contenedor.innerHTML = '';

  data.forEach((taller) => {
    const telefono = taller.phone ? taller.phone.replace(/\D/g, '') : '';
    const especialidad = taller.specialty || 'Mecánica general';
    const zona = taller.zone || 'Guadalajara y ZMG';
    const mensajeWA = `Hola, vi tu taller (${especialidad}) en MecániGO y necesito auxilio vial.`;
    const linkWhatsApp = telefono 
      ? `https://wa.me/52${telefono}?text=${encodeURIComponent(mensajeWA)}`
      : '#';

    const badge24h = taller.is_24h 
      ? `<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">24 HRS</span>`
      : '';

    const tarjeta = `
      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                <i class="fa-solid fa-wrench"></i>
              </div>
              <div>
                <h3 class="font-bold text-lg text-white capitalize leading-tight">${taller.name || 'Taller Mecánico'}</h3>
                <span class="text-xs font-medium text-amber-400">${especialidad}</span>
              </div>
            </div>
            ${badge24h}
          </div>

          <div class="space-y-1.5 text-slate-400 text-sm mb-5 mt-3">
            <p>
              <i class="fa-solid fa-location-dot text-amber-400 w-4 mr-1.5"></i>
              ${zona}
            </p>
            <p>
              <i class="fa-solid fa-phone text-amber-400 w-4 mr-1.5"></i>
              ${taller.phone || 'Teléfono pendiente'}
            </p>
          </div>
        </div>
        
        <a href="${linkWhatsApp}" target="_blank" 
           class="w-full text-center py-2.5 px-4 rounded-xl font-semibold text-sm transition ${telefono ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">
          <i class="fa-brands fa-whatsapp mr-1"></i> ${telefono ? 'Contactar por WhatsApp' : 'Sin WhatsApp registrado'}
        </a>
      </div>
    `;

    contenedor.innerHTML += tarjeta;
  });
}

cargarMecanicos();

// --- Registro de nuevos talleres ---
const formRegistro = document.getElementById('form-registro-mecanico');

if (formRegistro) {
  formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('btn-registrar');
    const mensaje = document.getElementById('mensaje-registro');
    const nombre = document.getElementById('input-nombre').value.trim();
    const telefono = document.getElementById('input-telefono').value.trim();
    const especialidad = document.getElementById('input-especialidad').value;
    const zona = document.getElementById('input-zona').value.trim();
    const es24h = document.getElementById('input-24h').checked;
   const clabe = document.getElementById('input-clabe').value.trim();
  const banco = document.getElementById('input-banco').value.trim();
  const titularCuenta = document.getElementById('input-titular').value.trim();
  const aceptoAcuerdo = document.getElementById('check-acepto-acuerdo').checked;

  if (clabe.length !== 18) {
    alert('La CLABE interbancaria debe tener exactamente 18 dígitos.');
    return;
  }

  if (!aceptoAcuerdo) {
    alert('Debes aceptar el Acuerdo de Afiliación y la comisión del 15% para registrarte.');
    return;
  }
const domicilio = document.getElementById('input-domicilio').value.trim();
    const inputIne = document.getElementById('input-ine');
    const archivoIne = inputIne?.files?.[0];

    if (!domicilio) {
      alert('Por favor ingresa el domicilio de tu taller o base.');
      return;
    }

    if (!archivoIne) {
      alert('Por favor sube una foto legible de tu INE para validar tu cuenta.');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Guardando...';
    mensaje.className = 'text-xs text-center hidden';

    let lat = 20.6597;
    let lng = -103.3496;

   if (navigator.geolocation) {
  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
    });
    lat = pos.coords.latitude;
    lng = pos.coords.longitude;
  } catch (geoErr) {
    console.warn('Usando ubicación predeterminada');
  }
} 
// Subir foto de INE comprimida a Storage
  const ineComprimido = await comprimirINE(archivoIne);
  const nombreArchivo = `ine_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from('ine-mecanicos')
    .upload(nombreArchivo, ineComprimido, {
      contentType: 'image/jpeg'
    });
    if (uploadError) {
      btn.disabled = false;
      btn.textContent = 'Registrarme ahora';
      mensaje.textContent = 'No se pudo subir la foto de tu INE: ' + uploadError.message;
      mensaje.className = 'text-xs text-center text-red-400';
      return;
    }
    const { error } = await supabase
      .from('mechanics')
      .insert([{ 
     name: nombre,
        phone: telefono,
        specialty: especialidad,
        zone: zona,
        is_24h: es24h,
        latitude: lat,
        longitude: lng,
        domicilio: domicilio,
        ine_url: nombreArchivo,
        clabe_interbancaria: clabe,
        banco: banco,
        titular_cuenta: titularCuenta,
        acepto_terminos_comision: true,
        fecha_aceptacion_terminos: new Date().toISOString(),
        porcentaje_comision: 15,
        estatus_cuenta: 'pendiente_validacion'   
      }]);

    btn.disabled = false;
    btn.textContent = 'Registrarme ahora';

    if (error) {
      console.error('❌ Error al registrar:', error);
      mensaje.textContent = 'No se pudo registrar: ' + error.message;
      mensaje.className = 'text-xs text-center text-red-400 mt-2';
      return;
    }

    mensaje.textContent = '✅ ¡Taller registrado con éxito!';
    mensaje.className = 'text-xs text-center text-green-400 mt-2';
    formRegistro.reset();

    cargarMecanicos();
  });
}

