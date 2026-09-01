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

it('Debe registrar un nuevo repuesto en inventario exitosamente', () => {
  // 1. Declarar la interceptación POST ANTES de enviar el formulario
  // Ajusta la URL al endpoint real de tu backend (Spring Boot)
  cy.intercept('GET', '**/api/usuarios/getUsuarios').as('getUsuariosReq');

    // 2. Navegar al apartado de Usuarios desde el menú lateral
    cy.get('aside').contains('Inventario').click();

    // Validar que estamos en la vista de Gestión de Vehículos
    cy.contains(/Gestión de inventario/i).should('be.visible');

    // 3. Hacer clic en el botón "+ Nuevo Vehículo"
    cy.contains('button', 'Nuevo Repuesto').click(); // Ajusta la ruta a tu API real
  
  // Asumiendo que navegas al formulario o abres un modal aquí...
  // cy.contains('button', 'Nuevo Vehículo').click();
  
  // Esperamos a que los usuarios carguen para que el <select> se llene
  // Si abres el modal mediante un botón en la vista principal, descomenta la siguiente línea:
  // cy.contains('button', 'Nuevo Repuesto').click();

  // ---------------------------------------------------------
  // 2. DILIGENCIAR EL FORMULARIO
  // ---------------------------------------------------------
  // Grupo 1: Información General
  cy.get('[name="nombre"]').type('Filtro de Aceite Sintético');
  cy.get('[name="referencia"]').type('FIL-ACE-2026');
  cy.get('[name="marca"]').type('Bosch');
  cy.get('[name="categoria"]').type('Filtros');

  // Grupo 2: Stock y Precio
  cy.get('[name="precio"]').type('45000');
  cy.get('[name="stock"]').type('30');
  cy.get('[name="stockMinimo"]').type('5');

  // Descripción (Textarea)
  cy.get('[name="descripcion"]').type('Filtro de alto rendimiento para motores de combustión.');

  // ---------------------------------------------------------
  // 3. GUARDAR Y VALIDAR
  // ---------------------------------------------------------
  // Clic en el botón principal dentro del modal
  cy.contains('button', 'Crear Repuesto').click();

  // Confirmar que la petición responde exitosamente (200 OK o 201 Created)
  cy.wait('@crearRepuestoReq').its('response.statusCode').should('be.oneOf', [ 200, 201 ]);

  // Validar presencia en la tabla o lista
  cy.contains('Filtro de Aceite Sintético').should('be.visible');
  cy.contains('FIL-ACE-2026').should('be.visible');
});
});