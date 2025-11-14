document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Obtención de Elementos del DOM ---
    const form = document.getElementById('registro-form');
    const nombreInput = document.getElementById('nombre');
    const emailInput = document.getElementById('email');
    const edadInput = document.getElementById('edad');
    
    // Botones y área de visualización
    const btnVer = document.getElementById('btnVer'); 
    const resultado = document.getElementById('resultado'); 
    const limpiarFormBtn = document.getElementById('limpiar-form-btn');
    const borrarDatosBtn = document.getElementById('borrar-datos-btn'); 

    const STORAGE_KEY = 'usuarios'; 

    // Inicializa el área de resultados como oculta por defecto.
    if (resultado) {
        resultado.style.display = "none";
    }

    // --- Funciones de Utilidad ---

    /**
     * Obtiene el array de usuarios del LocalStorage. 
     */
    function obtenerUsuarios() {
        const datos = localStorage.getItem(STORAGE_KEY);
        try {
            return datos ? JSON.parse(datos) : [];
        } catch (e) {
            console.error("Error al parsear datos de LocalStorage:", e);
            return [];
        }
    }
    
    /**
     * Limpia solo los campos del formulario y MUESTRA LA ALERTA.
     */
    function limpiarFormulario() {
        // Verifica si hay algún contenido para limpiar
        const nombre = nombreInput.value.trim();
        const email = emailInput.value.trim();
        const edad = edadInput.value.trim();
        
        if (nombre === "" && email === "" && edad === "") {
             // Si está vacío, no hace nada y no muestra la alerta
             return; 
        }

        form.reset();
        // ALERTA DE ÉXITO REQUERIDA: Confirma que la limpieza se realizó.
        alert('✅ Formulario de registro limpiado.'); 
    }

    // Función para dibujar y manejar el borrado individual y la lógica de Ver/Ocultar
    const mostrarOcultarDatos = () => {
        const usuariosGuardados = obtenerUsuarios();

        // === LÓGICA DE OCULTAR ===
        if (resultado.style.display !== "none" && btnVer.textContent === "Ocultar Datos") {
            if (usuariosGuardados.length > 0 || resultado.innerHTML.includes('Usuarios Guardados')) {
                resultado.style.display = "none";
                btnVer.textContent = "Ver Datos";
                return;
            }
        }
        
        // **********************************************
        // === LÓGICA DE MOSTRAR ===
        // **********************************************

        if (usuariosGuardados.length > 0) {
            let html = "<h3>Usuarios Guardados:</h3>";

            usuariosGuardados.forEach((u, i) => {
                // Genera el HTML con el botón de borrar individual:
                html += `
                    <div class="usuario" data-index="${i}">
                        <p><strong>Usuario #${i + 1}</strong></p>
                        <p><strong>Nombre:</strong> ${u.nombre}</p>
                        <p><strong>Email:</strong> ${u.email}</p>
                        <p><strong>Edad:</strong> ${u.edad}</p>
                        <button class="btn-borrar-individual" data-index="${i}">Borrar Usuario</button>
                    </div>
                    <hr>
                `;
            });

            resultado.innerHTML = html;
            resultado.style.display = "block";
            btnVer.textContent = "Ocultar Datos";

            // Lógica de Borrado Individual (Agregando Event Listeners)
            const botonesBorrar = document.querySelectorAll(".btn-borrar-individual");
            botonesBorrar.forEach((btn) => {
                btn.addEventListener("click", (e) => {
                    // CONFIRMACIÓN MANTENIDA: Es una acción irreversible.
                    if (confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
                        const index = parseInt(e.target.getAttribute("data-index"));
                        
                        let usuarios = obtenerUsuarios(); 
                        usuarios.splice(index, 1);
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));
                        
                        mostrarOcultarDatos(); 
                        // La actualización de la lista es la confirmación.
                    }
                });
            });

        } else {
            // === LÓGICA PARA "NO HAY DATOS" ===
            resultado.innerHTML = "<p>No hay usuarios guardados.</p>";
            resultado.style.display = "block";
            btnVer.textContent = "Ver Datos"; 
        }
    };


    // === 2. Funcionalidad de Guardado (Manejador de submit) ===
    form.addEventListener('submit', (e) => {
        e.preventDefault(); 

        if (!nombreInput.value.trim() || !emailInput.value.trim() || !edadInput.value.trim()) {
            // ALERTA MANTENIDA: Los errores de validación son necesarios.
            alert('Error de registro: Por favor, complete todos los campos.');
            return;
        }

        const usuarios = obtenerUsuarios();
        const nuevoUsuario = {
            nombre: nombreInput.value.trim(),
            email: emailInput.value.trim(),
            edad: edadInput.value.trim()
        };

        usuarios.push(nuevoUsuario);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));

        // Llama a limpiarFormulario, que tiene la alerta de éxito.
        limpiarFormulario(); 
        
        // Muestra o refresca la lista inmediatamente después de guardar
        mostrarOcultarDatos();
        
        // ALERTA DE ÉXITO DE REGISTRO ELIMINADA.
    });


    // === 3. Evento VER/OCULTAR (Botón) ===
    if (btnVer) {
        btnVer.addEventListener("click", mostrarOcultarDatos);
    }

    // === 4. Limpiar Formulario (Botón) ===
    if (limpiarFormBtn) {
        limpiarFormBtn.addEventListener('click', limpiarFormulario);
    }
    
    // === 5. Borrar Todos los Datos (Botón) ===
    if (borrarDatosBtn) {
        borrarDatosBtn.addEventListener('click', () => {
            const usuarios = obtenerUsuarios();
            
            if (usuarios.length === 0) {
                alert(" No hay datos para borrar.");
                return;
            }

            // CONFIRMACIÓN MANTENIDA: Es una acción irreversible.
            if (confirm('¿Estás seguro de que quieres BORRAR TODOS los datos? Esta acción es irreversible.')) {
                localStorage.removeItem(STORAGE_KEY);
                
                if (resultado.style.display !== "none") {
                    mostrarOcultarDatos();
                }
                // Usamos form.reset() para limpiar sin activar la alerta de "limpiar formulario"
                form.reset(); 
                
                // ALERTA DE ÉXITO REQUERIDA: Confirma la acción irreversible.
                alert(' Todos los datos de usuario han sido eliminados.');
            }
        });
    }
    
    // === INICIALIZACIÓN: PERSISTENCIA AL REFRESCAR ===
    if (btnVer) {
        mostrarOcultarDatos(); 
    }
});