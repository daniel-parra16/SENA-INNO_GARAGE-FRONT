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

  it('Debe crear un nuevo usuario con rol CLIENTE exitosamente', () => {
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

    // 4. Seleccionar la pestaña / rol CLIENTE
    cy.contains('button', 'Admin').click();

    // 5. Diligenciar el formulario usando los placeholders visibles
    // Select de Tipo de Documento (selecciona el primer option activo)
    // Es mucho más seguro usar el ID específico que vimos en tu componente React
    cy.get('#tipoDocumento').select(1, { force: true });
    // Datos Personales y de Contacto
    cy.get('input[placeholder="Documento de identidad"]').type('1098765123');
    cy.get('input[placeholder="Ej: Juan"]').type('Carlos');
    cy.get('input[placeholder="Ej: Pérez"]').type('Mendoza');
    cy.get('input[placeholder="Número de contacto"]').type('3001234567');
    cy.get('input[placeholder="correo@ejemplo.com"]').type('carlos.mendoza123@email.com');

    // Dirección (Opcional / Datos de vía)
    cy.get('[name="direccion.tipoVia"]').select(1, { force: true }); // Selecciona tipo de vía // Selecciona tipo de vía
    cy.get('input[placeholder="Ej: 45"]').type('45');
    cy.get('input[placeholder="Ej: 30"]').type('12');
    cy.get('input[placeholder="Ej: 12"]').type('34');
    cy.get('input[placeholder="Ej: Apto 202"]').type('Apto 501');

    // 6. Enviar formulario
    cy.contains('button', 'Crear Usuario').click();

    // 7. Aserciones
    // Esperar la respuesta HTTP exitosa (200 / 201)
    cy.wait('@crearUsuarioReq').its('response.statusCode').should('be.oneOf', [200, 201]);

    cy.contains('button', 'Entendido').click();

    // Verificar que el modal se cerró y el usuario aparece en la tabla
    cy.contains('1098765123').should('be.visible');
    cy.contains('Carlos Mendoza').should('be.visible');
  });
});