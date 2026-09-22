describe('Flujo completo: Aprobar Cotización, Crear Orden y avanzar hasta Entregada - Inno Garage', () => {
    beforeEach(() => {
        // 1. Iniciar sesión previamente
        cy.visit('http://localhost:5173/login');
        cy.get('input[type="text"]').type('1234');
        cy.get('input[type="password"]').type('1234');
        cy.get('button').contains('Iniciar sesion').click();

        // Confirmar llegada al Dashboard principal
        cy.url().should('match', /\/(|General|Home_responsable)$/);
    });

    it('Debe aprobar una cotización, crear la orden y llevarla hasta el estado Entregada', () => {
        // Interceptores
        cy.intercept('GET', '**/api/cotizaciones**').as('getCotizacionesReq');
        cy.intercept('POST', '**/api/cotizaciones/**/aprobar').as('aprobarCotizacionReq'); // ⚠️ verifica URL real
        cy.intercept('GET', '**/api/usuarios/getMecanicos').as('getMecanicosReq'); // corregido
        cy.intercept('POST', '**/api/ordenes').as('crearOrdenReq'); // ⚠️ verifica URL real
        cy.intercept('GET', '**/api/ordenes**').as('getOrdenesReq');
        cy.intercept('PATCH', '**/api/ordenes/**/estado').as('cambiarEstadoReq');

        let vehiculoPlaca;

        // ───────── MÓDULO DE COTIZACIONES ─────────
        cy.get('aside').contains('Cotizaciones').click();
        cy.contains(/Cotizaciones/i).should('be.visible');
        cy.wait('@getCotizacionesReq');

        // Buscar una fila con estado PENDIENTE y capturar la placa del vehículo para luego ubicar la orden
        cy.contains('tr', 'Pendiente').first().within(() => {
            cy.get('[class*=plate]')
                .invoke('text')
                .then((placa) => {
                    vehiculoPlaca = placa.trim();
                });

            // Click en el botón que al hacer hover muestra "Aprobar"
            cy.get('button[title="Aprobar"]').click();
        });

        // ───────── MODAL "CREAR ORDEN" ─────────
        cy.contains(/Crear Orden/i).should('be.visible');

        // Esperar a que carguen los mecánicos disponibles
        cy.wait('@getMecanicosReq');

        // Seleccionar un mecánico (el primero de la lista)
        cy.get('button')
            .filter((_, el) => /#\d+/.test(el.textContent))
            .first()
            .as('mecanicoCard');

        cy.get('@mecanicoCard').click();
        cy.get('@mecanicoCard').should(($btn) => {
            expect($btn.attr('class')).to.match(/mecanicoCardActive/);
        });

        // Ingresar Km de entrada
        cy.get('#kmEntrada').should('be.visible').type('45000');

        // Ingresar Observaciones
        cy.get('#observaciones')
            .should('be.visible')
            .type('Entregar informe de daños');

        // Enviar el formulario de creación de orden
        cy.contains('button', 'Crear Orden').click();

        // Validar la respuesta del backend al crear la orden
        cy.wait('@crearOrdenReq')
            .its('response.statusCode')
            .should('be.oneOf', [200, 201]);

        // Validar mensaje de confirmación
        cy.contains(/Orden creada correctamente/i).should('be.visible');

        // Click en el botón "Entendido"
        cy.contains('button', 'Entendido').click();

        // ───────── MÓDULO DE ÓRDENES ─────────
        cy.get('aside').contains('Órdenes').click();
        cy.contains(/Órdenes/i).should('be.visible');
        cy.wait('@getOrdenesReq');

        // Función auxiliar para ubicar la fila de la orden por placa de vehículo
        const getOrdenRow = () => {
            return cy.get('table tbody tr').filter((_, row) => {
                return Cypress.$(row).text().includes(vehiculoPlaca);
            });
        };

        // Validar que la orden nace en estado "Recibido"
        getOrdenRow().should('contain.text', 'Recibido');

        // 1. RECIBIDO -> EN_DIAGNOSTICO
        getOrdenRow().within(() => {
            cy.get('button[data-tooltip="Enviar a diagnóstico"]').click();
        });
        cy.wait('@cambiarEstadoReq').its('response.statusCode').should('be.oneOf', [200, 201]);
        cy.wait('@getOrdenesReq');
        getOrdenRow().should('contain.text', 'Diagnóstico');

        // 2. EN_DIAGNOSTICO -> ESPERANDO_REPUESTOS
        getOrdenRow().within(() => {
            cy.get('button[data-tooltip="Esperar repuestos"]').click();
        });
        cy.wait('@cambiarEstadoReq').its('response.statusCode').should('be.oneOf', [200, 201]);
        cy.wait('@getOrdenesReq');
        getOrdenRow().should('contain.text', 'Esperando repuestos');

        // 3. ESPERANDO_REPUESTOS -> EN_REPARACION
        getOrdenRow().within(() => {
            cy.get('button[data-tooltip="Iniciar reparación"]').click();
        });
        cy.wait('@cambiarEstadoReq').its('response.statusCode').should('be.oneOf', [200, 201]);
        cy.wait('@getOrdenesReq');
        getOrdenRow().should('contain.text', 'Reparación');

        // 4. EN_REPARACION -> LISTA
        getOrdenRow().within(() => {
            cy.get('button[data-tooltip="Marcar lista"]').click();
        });
        cy.wait('@cambiarEstadoReq').its('response.statusCode').should('be.oneOf', [200, 201]);
        cy.wait('@getOrdenesReq');
        getOrdenRow().should('contain.text', 'Lista');

        // 5. LISTA -> ENTREGADA
        getOrdenRow().within(() => {
            cy.get('button[data-tooltip="Entregar orden"]').click();
        });
        cy.wait('@cambiarEstadoReq').its('response.statusCode').should('be.oneOf', [200, 201]);
        cy.wait('@getOrdenesReq');

        // ───────── VALIDACIÓN FINAL ─────────
        getOrdenRow().should('contain.text', 'Entregada');
    });
});