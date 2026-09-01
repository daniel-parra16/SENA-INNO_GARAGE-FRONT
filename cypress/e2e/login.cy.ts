describe("Pruebas E2E - Login Inno Garage", () => {

  it("Debe iniciar sesión correctamente", () => {

    // Abrir Inno Garage
    cy.visit("http://localhost:5173/login");

    // Verificar que estamos en el login
    cy.contains("Iniciar sesion").should("be.visible");

    // Escribir correo
    cy.get('input[type="text"]')
      .type("1234");

    // Escribir contraseña
    cy.get('input[type="password"]')
      .type("1234");

    // Presionar botón de iniciar sesión
    cy.get('button').contains("Iniciar sesion")
      .click();

    // Esperar a que termine el proceso de login
    cy.url().should(
      "match",
      /\/(|)$/
    );

    // Verificar que se guardó el token
    cy.window().then((window) => {
      expect(window.localStorage.getItem("auth")).to.not.be.null;
    });

  });

});