// Configuración - REEMPLAZA CON TUS DATOS
const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';
const API_KEY = 'TU_API_KEY_DE_GOOGLE_AQUI';
const RANGE = 'Sheet1!A:J'; // Ajusta según el nombre de tu hoja

class DashboardAnimales {
    constructor() {
        this.animales = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.cargarAnimales();
    }

    bindEvents() {
        // Botón nuevo animal
        document.getElementById('btnNuevoAnimal').addEventListener('click', () => {
            this.mostrarModal();
        });

        // Formulario
        document.getElementById('formAnimal').addEventListener('submit', (e) => {
            e.preventDefault();
            this.guardarAnimal();
        });

        // Cancelar
        document.getElementById('btnCancelar').addEventListener('click', () => {
            this.cerrarModal();
        });

        // Cambio de género
        document.getElementById('genero').addEventListener('change', (e) => {
            this.toggleGestaciones(e.target.value);
        });

        // Cerrar modales al hacer click fuera
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
    }

    toggleGestaciones(genero) {
        const container = document.getElementById('gestionesContainer');
        container.style.display = genero === 'Hembra' ? 'block' : 'none';
    }

    async cargarAnimales() {
        try {
            const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${RANGE}?key=${API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.values && data.values.length > 1) {
                // Saltar la primera fila (headers)
                this.animales = data.values.slice(1).map(fila => ({
                    id: fila[0],
                    nombre: fila[1],
                    genero: fila[2],
                    peso: fila[3],
                    edad: fila[4],
                    gestaciones: fila[5],
                    foto_url: fila[6],
                    pdf_url: fila[7],
                    fecha_creacion: fila[8],
                    url_perfil: fila[9]
                }));
                this.mostrarAnimales();
            }
        } catch (error) {
            console.error('Error cargando animales:', error);
        }
    }

    mostrarAnimales() {
        const container = document.getElementById('listaAnimales');
        
        if (this.animales.length === 0) {
            container.innerHTML = '<p>No hay animales registrados.</p>';
            return;
        }

        container.innerHTML = this.animales.map(animal => `
            <div class="animal-card">
                <div class="animal-header">
                    <h3>${animal.nombre}</h3>
                    <span class="genero-badge ${animal.genero.toLowerCase()}">${animal.genero}</span>
                </div>
                
                ${animal.foto_url ? `<img src="${animal.foto_url}" alt="${animal.nombre}" class="animal-foto" onerror="this.style.display='none'">` : ''}
                
                <div class="animal-info">
                    <p><strong>Peso:</strong> ${animal.peso} kg</p>
                    <p><strong>Edad:</strong> ${animal.edad} años</p>
                    ${animal.genero === 'Hembra' ? `<p><strong>Gestaciones:</strong> ${animal.gestaciones || 0}</p>` : ''}
                    ${animal.pdf_url ? `<p><strong>Pedigree:</strong> <a href="${animal.pdf_url}" target="_blank">Ver PDF</a></p>` : ''}
                </div>
                
                <div class="animal-actions">
                    <button onclick="dashboard.mostrarQR('${animal.id}')" class="btn-primary btn-small">QR</button>
                    <button onclick="dashboard.editarAnimal('${animal.id}')" class="btn-primary btn-small">Editar</button>
                    <button onclick="dashboard.eliminarAnimal('${animal.id}')" class="btn-secondary btn-small">Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    mostrarModal(animal = null) {
        const modal = document.getElementById('modalAnimal');
        const titulo = document.getElementById('modalTitulo');
        const form = document.getElementById('formAnimal');
        
        if (animal) {
            titulo.textContent = 'Editar Animal';
            this.llenarFormulario(animal);
        } else {
            titulo.textContent = 'Nuevo Animal';
            form.reset();
            document.getElementById('animalId').value = '';
        }
        
        modal.style.display = 'block';
    }

    llenarFormulario(animal) {
        document.getElementById('animalId').value = animal.id;
        document.getElementById('nombre').value = animal.nombre;
        document.getElementById('genero').value = animal.genero;
        document.getElementById('peso').value = animal.peso;
        document.getElementById('edad').value = animal.edad;
        document.getElementById('gestaciones').value = animal.gestaciones || 0;
        document.getElementById('foto_url').value = animal.foto_url || '';
        document.getElementById('pdf_url').value = animal.pdf_url || '';
        
        this.toggleGestaciones(animal.genero);
    }

    async guardarAnimal() {
        const formData = new FormData(document.getElementById('formAnimal'));
        const animalId = formData.get('animalId');
        const baseUrl = window.location.origin;
        
        const animal = {
            nombre: formData.get('nombre'),
            genero: formData.get('genero'),
            peso: formData.get('peso'),
            edad: formData.get('edad'),
            gestaciones: formData.get('gestaciones') || 0,
            foto_url: formData.get('foto_url'),
            pdf_url: formData.get('pdf_url'),
            fecha_creacion: new Date().toISOString(),
            url_perfil: animalId ? '' : `${baseUrl}/animal.html?id=${this.generarId()}`
        };

        // Aquí implementarás la lógica para guardar en Google Sheets
        // Usando Google Apps Script o API directa
        
        console.log('Guardando animal:', animal);
        this.cerrarModal();
        await this.cargarAnimales(); // Recargar lista
    }

    generarId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    editarAnimal(id) {
        const animal = this.animales.find(a => a.id === id);
        if (animal) {
            this.mostrarModal(animal);
        }
    }

    async eliminarAnimal(id) {
        if (confirm('¿Estás seguro de eliminar este animal?')) {
            // Implementar eliminación en Google Sheets
            console.log('Eliminando animal:', id);
            await this.cargarAnimales(); // Recargar lista
        }
    }

    mostrarQR(animalId) {
        const animal = this.animales.find(a => a.id === animalId);
        if (!animal) return;

        const modal = document.getElementById('modalQR');
        const qrContainer = document.getElementById('qrcode');
        
        qrContainer.innerHTML = '';
        
        QRCode.toCanvas(qrContainer, animal.url_perfil, {
            width: 200,
            margin: 2
        }, function(error) {
            if (error) console.error(error);
        });

        // Configurar botón de descarga
        document.getElementById('btnDescargarQR').onclick = () => {
            this.descargarQR(animal.nombre);
        };

        document.getElementById('btnCerrarQR').onclick = () => {
            modal.style.display = 'none';
        };

        modal.style.display = 'block';
    }

    descargarQR(nombreAnimal) {
        const canvas = document.querySelector('#qrcode canvas');
        const enlace = document.createElement('a');
        enlace.download = `qr-${nombreAnimal.toLowerCase().replace(/\s+/g, '-')}.png`;
        enlace.href = canvas.toDataURL();
        enlace.click();
    }

    cerrarModal() {
        document.getElementById('modalAnimal').style.display = 'none';
    }
}

// Inicializar dashboard
const dashboard = new DashboardAnimales();