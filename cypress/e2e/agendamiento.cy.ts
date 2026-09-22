describe('Módulo de Agendamientos - Inno Garage', () => {
  beforeEach(() => {
    // 1. Iniciar sesión previamente
    cy.visit('http://localhost:5173/login');
    cy.get('input[type="text"]').type('1234');
    cy.get('input[type="password"]').type('1234');
    cy.get('button').contains('Iniciar sesion').click();

    // Confirmar llegada al Dashboard principal
    cy.url().should('match', /\/(|General|Home_responsable)$/);
  });

  it('Debe registrar un nuevo agendamiento exitosamente', () => {
    // 1. Declarar interceptores ANTES de disparar las peticiones
    cy.intercept('GET', '**/api/usuarios/getUsuarios').as('getUsuariosReq');
    cy.intercept('GET', '**/api/vehiculos/**').as('getVehiculosReq'); // ajusta al endpoint real
    cy.intercept('POST', '**/api/agendamientos/**').as('crearAgendamientoReq'); // ajusta al endpoint real

    // 2. Navegar al apartado de Agendamientos desde el menú lateral
    cy.get('aside').contains('Agendamientos').click();

    // Validar que estamos en la vista de Agendamientos
    cy.contains(/Agendamientos/i).should('be.visible');

    // 3. Hacer clic en el botón "Nuevo agendamiento"
    cy.contains('button', 'Nuevo agendamiento').click();

    // 4. Validar que el modal del formulario se muestra correctamente
    cy.contains('Nuevo Agendamiento').should('be.visible');

    // Esperar a que carguen los usuarios en el select (si aplica)
    cy.wait('@getUsuariosReq');

    // 5. Seleccionar Cliente
    cy.get('#usuarioId').should('be.visible').select(1); // o .select('numeroDocumento') si conoces el valor exacto

    // Esperar a que carguen los vehículos del cliente seleccionado
    cy.wait('@getVehiculosReq');

    // 6. Seleccionar Vehículo (ya habilitado tras elegir cliente)
    cy.get('#placaVehiculo')
      .should('be.visible')
      .and('not.be.disabled')
      .select(1); // o .select('PLACA123') si conoces el valor exacto

    // 7. Ingresar Fecha y hora
    cy.get('#fechaHora')
      .should('be.visible')
      .type('2026-09-05T10:30');

    // 8. Ingresar Observaciones (opcional)
    cy.get('#observaciones')
      .should('be.visible')
      .type('Revisión general del vehículo');

    // 9. Enviar el formulario
    cy.contains('button', 'Crear Agendamiento').click();

    // 11. Validar que el modal se cerró y/o se muestra confirmación
    cy.contains('Agendamiento creado correctamente').should('be.visible');
  });
});