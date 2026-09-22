describe('Módulo de Cotizaciones - Inno Garage', () => {
  beforeEach(() => {
    // 1. Iniciar sesión previamente
    cy.visit('http://localhost:5173/login');
    cy.get('input[type="text"]').type('1234');
    cy.get('input[type="password"]').type('1234');
    cy.get('button').contains('Iniciar sesion').click();

    // Confirmar llegada al Dashboard principal
    cy.url().should('match', /\/(|General|Home_responsable)$/);
  });

  it('Debe registrar una nueva cotización exitosamente', () => {
    // 1. Declarar interceptores ANTES de disparar las peticiones
    cy.intercept('GET', '**/api/usuarios/getUsuarios').as('getUsuariosReq');
    cy.intercept('GET', '**/api/vehiculos/**').as('getVehiculosReq');
    cy.intercept('POST', '**/api/cotizaciones').as('crearCotizacionReq'); // corregido
    cy.intercept('GET', '**/api/cotizaciones**').as('getCotizacionesListaReq'); // refresco de tabla

    // 2. Navegar al apartado de Cotizaciones desde el menú lateral
    cy.get('aside').contains('Cotizaciones').click();

    // Validar que estamos en la vista de Cotizaciones
    cy.contains(/Cotizaciones/i).should('be.visible');

    // 3. Hacer clic en el botón "Nueva cotización"
    cy.contains('button', 'Nueva cotización').click();

    // 4. Validar que el modal del formulario se muestra correctamente
    cy.contains(/Nueva Cotización/i).should('be.visible');

    // Esperar a que carguen los usuarios en el select
    cy.wait('@getUsuariosReq');

    // 5. Seleccionar Cliente
    cy.get('#usuarioId').should('be.visible').select(1); // o .select('numeroDocumento') si conoces el valor exacto

    // Esperar a que carguen los vehículos del cliente seleccionado
    cy.wait('@getVehiculosReq');

    // 6. Seleccionar Vehículo (habilitado tras elegir cliente)
    cy.get('#placaVehiculo')
      .should('be.visible')
      .and('not.be.disabled')
      .select(1); // o .select('PLACA123') si conoces el valor exacto

    // 7. Ingresar Fecha de entrada
    cy.get('#fechaEntrada')
      .should('be.visible')
      .type('2025-12-15T09:00');

    // 8. Ingresar Fecha estimada de salida
    cy.get('#fechaEstimadaSalida')
      .should('be.visible')
      .type('2025-12-16T17:00');

    // 9. Ingresar Descripción del problema
    cy.get('#descripcionProblema')
      .should('be.visible')
      .type('Ruido en la parte delantera');

    // 10. Llenar el primer ítem de Insumos y servicios (por defecto tipo REPUESTO)
    cy.get(`[class*=insumoRow]`).eq(0).within(() => {
      // Dejar el tipo como REPUESTO (ya viene así por defecto)
      cy.get('select').eq(0).should('have.value', 'REPUESTO');

      // Esperar a que el select de repuestos tenga opciones cargadas (más de la opción "hidden" inicial)
      cy.get('select').eq(1)
        .find('option')
        .should('have.length.greaterThan', 1);

      // Seleccionar el primer repuesto disponible de la lista
      cy.get('select').eq(1).select(1);

      // Cantidad
      cy.get('input[type="number"]').eq(0).clear().type('2');

      // Precio unitario es readOnly cuando el tipo es REPUESTO, se autocompleta al elegir el repuesto
      cy.get('input[type="number"]').eq(1).should('not.have.value', '0');
    });

    // 11. Agregar un segundo ítem de tipo Mano de obra
    cy.contains('button', 'Agregar ítem').click();

    cy.get(`[class*=insumoRow]`).eq(1).within(() => {
      // Cambiar tipo a Mano de obra
      cy.get('select').eq(0).select('MANO_DE_OBRA');

      // Descripción (input, ya que es mano de obra)
      cy.get('input').eq(0).type('Diagnóstico general');

      // Cantidad
      cy.get('input[type="number"]').eq(0).clear().type('1');

      // Precio unitario (editable en mano de obra)
      cy.get('input[type="number"]').eq(1).clear().type('50000');
    });

    // 12. Ingresar Observaciones (opcional)
    cy.get('#observaciones')
      .should('be.visible')
      .type('Revisar frenos también');

    // 13. Enviar el formulario
    cy.contains('button', 'Crear Cotización').click();

    // 14. Validar la respuesta del backend al crear
    cy.wait('@crearCotizacionReq')
      .its('response.statusCode')
      .should('eq', 201); // en tu captura el status es 201, no 200

    // 15. Validar mensaje de éxito
    cy.contains('Éxito').should('be.visible');
    cy.contains('Cotización creada correctamente').should('be.visible');

    // 16. Cerrar el modal de confirmación
    cy.contains('button', 'Entendido').click();

    // 17. Esperar a que la tabla se refresque con la nueva cotización
    cy.wait('@getCotizacionesListaReq');

  });
});