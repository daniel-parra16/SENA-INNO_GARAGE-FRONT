describe('Módulo de Usuarios - Inno Garage', () => {
  beforeEach(() => {
    // 1. Iniciar sesión previamente
    cy.visit('http://localhost:5173/login');
    cy.get('input[type="text"]').type('1234');
    cy.get('input[type="password"]').type('1234');
    cy.get('button').contains('Iniciar sesion').click();
    
    // Confirmar llegada al Dashboard principal
    cy.url().should('match', /\/(|General|Home_responsable)$/);
  });

it('Debe crear un usuario con rol MECÁNICO exitosamente', () => {

  // Interceptar la API de creación de usuario
  cy.intercept('POST', '**/api/usuarios**').as('crearUsuarioReq');

    // 2. Navegar al apartado de Usuarios desde el menú lateral
    cy.get('aside').contains('Usuarios').click();

    // Validar que estamos en la vista de Gestión de Usuarios
    cy.contains('h1', 'Gestión de Usuarios').should('be.visible');

    // 3. Hacer clic en el botón "+ Nuevo Usuario"
    cy.contains('button', 'Nuevo Usuario').click();

    // Validar apertura del modal "Agregar Usuario"
    cy.contains('Agregar Usuario').should('be.visible');
  // 1. Seleccionar la pestaña / rol MECÁNICO
  cy.contains('button', 'Mecánico').click();

  // ---------------------------------------------------------
  // 2. DATOS PERSONALES
  // ---------------------------------------------------------
  // Selecciona la segunda opción del select (índice 1)
  cy.get('[name="tipoDocumento"]').select(1, { force: true }); 
  cy.get('[name="numeroDocumento"]').type('1098765456');
  cy.get('[name="nombre"]').type('Carlos');
  cy.get('[name="apellido"]').type('Mendoza');
  cy.get('[name="telefono"]').type('3001234567');
  cy.get('[name="correo"]').type('carlos.mendoza23@innogarage.com');

  // ---------------------------------------------------------
  // 3. DIRECCIÓN (Opcional, pero llenamos un par para la prueba)
  // ---------------------------------------------------------
  cy.get('[name="direccion.tipoVia"]').select(1, { force: true });
  cy.get('[name="direccion.numero"]').type('45');
  cy.get('[name="direccion.numeroSecundario"]').type('30');
  cy.get('[name="direccion.complemento"]').type('Taller Sur');

  // ---------------------------------------------------------
  // 4. SECCIÓN ESPECÍFICA DE MECÁNICO
  // ---------------------------------------------------------
  
  // A. Especialidades (Checkboxes)
  // Buscamos el label que contiene el texto exacto de la especialidad
  // y luego hacemos check en el input que está por dentro.
  cy.contains('label', 'Motor').find('input[type="checkbox"]').check({ force: true });
  cy.contains('label', 'Frenos').find('input[type="checkbox"]').check({ force: true });

  // Validar que las etiquetas se pintaron en "Especialidades seleccionadas"
  cy.get('[class*="selectedTags"]').should('contain', 'Motor'); // Ajusta la clase si es necesario
  
  // B. Descripción
  cy.get('[name="mecanico.descripcion"]').type('Especialista en reparación de motores de combustión interna y sistemas de frenos ABS.');

  // C. Años de experiencia
  cy.get('[name="mecanico.aniosExperiencia"]').type('8');

  // D. Disponible (Toggle)
  // En tu imagen se ve activo por defecto. Si quisieras desactivarlo, usarías:
  // cy.get('[name="mecanico.disponible"]').uncheck({ force: true });

  // ---------------------------------------------------------
  // 5. GUARDAR Y VALIDAR
  // ---------------------------------------------------------
  
  // Interceptar la petición de guardado para esperarla luego
  // (Asegúrate de que esta ruta coincida con tu endpoint real de Spring Boot / AWS)
  cy.intercept('POST', '**/api/usuarios').as('crearMecanicoReq');

  // Clic en Crear Usuario
  cy.contains('button', 'Crear Usuario').click();

  // Esperar la respuesta exitosa (200 OK o 201 Created)
  cy.wait('@crearMecanicoReq').its('response.statusCode').should('be.oneOf', [ 200, 201 ]);
  
  // Cerrar el modal de éxito (el problema que arreglaste antes)
  cy.contains('button', 'Entendido').click();

  // Validar que el mecánico nuevo aparece en la tabla
  cy.contains('Carlos Mendoza').should('be.visible');
});
});