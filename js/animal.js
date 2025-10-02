// Configuración - USA LOS MISMOS VALORES QUE EN app.js
const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';
const API_KEY = 'TU_API_KEY_DE_GOOGLE_AQUI';
const RANGE = 'Sheet1!A:J';

class PerfilAnimal {
    constructor() {
        this.animal = null;
        this.init();
    }

    init() {
        this.cargarPerfil();
    }

    async cargarPerfil() {
        const urlParams = new URLSearchParams(window.location.search);
        const animalId = urlParams.get('id');

        if (!animalId) {
            this.mostrarError('ID de animal no especificado');
            return;
        }

        try {
            const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${RANGE}?key=${API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.values && data.values.length > 1) {
                const animales = data.values.slice(1).map(fila => ({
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

                this.animal = animales.find(a => a.id === animalId);
                
                if (this.animal) {
                    this.mostrarPerfil();
                } else {
                    this.mostrarError('Animal no encontrado');
                }
            }
        } catch (error) {
            console.error('Error cargando perfil:', error);
            this.mostrarError('Error al cargar el perfil');
        }
    }

    mostrarPerfil() {
        document.getElementById('nombreAnimal').textContent = this.animal.nombre;
        
        const contenido = `
            <div class="perfil-info">
                ${this.animal.foto_url ? 
                    `<img src="${this.animal.foto_url}" alt="${this.animal.nombre}" class="perfil-foto" onerror="this.style.display='none'">` 
                    : ''}
                
                <div class="info-group">
                    <h3>Información Básica</h3>
                    <p><strong>Nombre:</strong> ${this.animal.nombre}</p>
                    <p><strong>Género:</strong> ${this.animal.genero}</p>
                    <p><strong>Peso:</strong> ${this.animal.peso} kg</p>
                    <p><strong>Edad:</strong> ${this.animal.edad} años</p>
                    ${this.animal.genero === 'Hembra' && this.animal.gestaciones ? 
                        `<p><strong>Número de Gestaciones:</strong> ${this.animal.gestaciones}</p>` 
                        : ''}
                </div>

                ${this.animal.pdf_url ? `
                <div class="info-group">
                    <h3>Documentación</h3>
                    <p>
                        <strong>Pedigree:</strong> 
                        <a href="${this.animal.pdf_url}" target="_blank" style="color: #3498db;">
                            Ver PDF del Pedigree
                        </a>
                    </p>
                </div>
                ` : ''}

                <div class="qr-container">
                    <h3>QR para Compartir</h3>
                    <div id="qrcode"></div>
                    <p style="font-size: 14px; color: #666; margin-top: 10px;">
                        Escanea este código para acceder a este perfil
                    </p>
                </div>

                <button class="btn-descargar-pdf" onclick="window.print()">
                    📄 Descargar Perfil como PDF
                </button>
            </div>
        `;

        document.getElementById('perfilContent').innerHTML = contenido;
        this.generarQR();
    }

    generarQR() {
        // Cargar la librería QR dinámicamente
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js';
        script.onload = () => {
            QRCode.toCanvas(document.getElementById('qrcode'), window.location.href, {
                width: 150,
                margin: 2
            }, function(error) {
                if (error) console.error(error);
            });
        };
        document.head.appendChild(script);
    }

    mostrarError(mensaje) {
        document.getElementById('perfilContent').innerHTML = `
            <div class="perfil-info">
                <h2>Error</h2>
                <p>${mensaje}</p>
                <a href="/" style="color: #3498db;">Volver al Dashboard</a>
            </div>
        `;
    }
}

// Inicializar perfil
const perfil = new PerfilAnimal();