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

it('Debe registrar un nuevo vehículo exitosamente', () => {
  // 1. Interceptar la carga inicial de usuarios (MUY IMPORTANTE)
  // Cypress debe esperar a que el backend responda con la lista de clientes 
  // antes de intentar hacer clic en el select.
  cy.intercept('GET', '**/api/usuarios/getUsuarios').as('getUsuariosReq');

    // 2. Navegar al apartado de Usuarios desde el menú lateral
    cy.get('aside').contains('Vehículos').click();

    // Validar que estamos en la vista de Gestión de Vehículos
    cy.contains('h1', 'Gestión de Vehículos').should('be.visible');

    // 3. Hacer clic en el botón "+ Nuevo Vehículo"
    cy.contains('button', 'Nuevo Vehículo').click(); // Ajusta la ruta a tu API real
  
  // Asumiendo que navegas al formulario o abres un modal aquí...
  // cy.contains('button', 'Nuevo Vehículo').click();
  
  // Esperamos a que los usuarios carguen para que el <select> se llene
  cy.wait('@getUsuariosReq');

  // ---------------------------------------------------------
  // 2. DILIGENCIAR EL FORMULARIO
  // ---------------------------------------------------------
  
  // Seleccionar el propietario (Seleccionamos el segundo usuario de la lista, índice 1)
  cy.get('[name="numero_documento_propietario"]').select(1, { force: true });

  // Llenar datos del vehículo
  cy.get('[name="placa"]').type('ABC456');
  cy.get('[name="marca"]').type('Toyota');
  cy.get('[name="modelo"]').type('Corolla');
  cy.get('[name="anio"]').type('2026'); // Recuerda que tu validación bloquea letras aquí
  cy.get('[name="color"]').type('Dorado');
  cy.get('[name="vin"]').type('3VWC57AXX7451236');
  cy.get('[name="kilometraje"]').type('15000');

  // ---------------------------------------------------------
  // 3. GUARDAR Y VALIDAR
  // ---------------------------------------------------------
  
  // Interceptar la petición POST al backend (Spring Boot/AWS)
  cy.intercept('POST', '**/api/vehiculos').as('crearVehiculoReq'); // Ajusta tu endpoint

  // Clic en el botón de creación
  cy.contains('button', 'Crear Vehículo').click();

  // Verificar que la respuesta de tu servidor sea exitosa
  cy.wait('@crearVehiculoReq').its('response.statusCode').should('be.oneOf', [ 200, 201 ]);

  // Cerrar el modal de éxito (asumiendo que reutilizas el mismo de usuarios)
  // cy.contains('button', 'Entendido').click();

  // Validar que el vehículo aparece en tu tabla o lista principal
  cy.contains('ABC456').should('be.visible'); 
});
});