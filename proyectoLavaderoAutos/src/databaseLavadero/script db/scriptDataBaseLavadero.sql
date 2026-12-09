/*
    DataBaseLavadero - Esquema de base de datos
    Motor: Microsoft SQL Server

    Descripcion:
        Crea la base de datos DataBaseLavadero con las tablas del dominio del
        lavadero de vehiculos, sus claves primarias, claves foraneas y relaciones.

    Alcance:
        Esquema y datos iniciales de los catalogos: utilerias, categorias y estados
        de lavado, categorias, marcas y modelos de vehiculo. Las inserciones son
        idempotentes y no destructivas. Incluye la migracion de Lavado.utileria a
        DetalleUtileria para bases existentes.

    Caracteristicas:
        - Idempotente: crea la base y las tablas solo si no existen. La migracion
          de utilerias por lavado copia y verifica los datos antes de eliminar la
          columna escalar Lavado.utileria.
        - La herencia Cliente/Persona se implementa como tabla por tipo (TPT):
          Cliente comparte la clave primaria codigoPersona de Persona.
        - Se preserva la relacion Lavado -> Vehiculo -> Cliente, sin una clave
          foranea directa de Lavado hacia Cliente.

    Uso:
        Revisar el script y ejecutarlo manualmente en SQL Server Management
        Studio o sqlcmd sobre una instancia de SQL Server accesible.
*/

SET NOCOUNT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
GO

/* 1. Base de datos */
IF DB_ID(N'DataBaseLavadero') IS NULL
BEGIN
    CREATE DATABASE [DataBaseLavadero] COLLATE Modern_Spanish_CI_AS;
END
GO

USE [DataBaseLavadero];
GO

/* 2. Personas y clientes (herencia TPT) */

IF OBJECT_ID(N'dbo.Persona', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Persona
    (
        codigoPersona BIGINT IDENTITY(1,1) NOT NULL,
        nombre        VARCHAR(100) NOT NULL,
        apellido      VARCHAR(100) NOT NULL,
        dni           BIGINT       NOT NULL,
        email         VARCHAR(150) NULL,
        celular       BIGINT       NULL,
        CONSTRAINT PK_Persona PRIMARY KEY (codigoPersona)
    );
END
GO

IF OBJECT_ID(N'dbo.Cliente', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Cliente
    (
        codigoPersona BIGINT NOT NULL,
        estadoCliente BIT    NOT NULL,
        CONSTRAINT PK_Cliente PRIMARY KEY (codigoPersona),
        CONSTRAINT FK_Cliente_Persona FOREIGN KEY (codigoPersona)
            REFERENCES dbo.Persona (codigoPersona)
    );
END
GO

/* 3. Catalogo de vehiculos */

IF OBJECT_ID(N'dbo.CategoriaVehiculo', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CategoriaVehiculo
    (
        codigoCategoriaVehi BIGINT       IDENTITY(1,1) NOT NULL,
        categoriaVehi       VARCHAR(100) NOT NULL,
        CONSTRAINT PK_CategoriaVehiculo PRIMARY KEY (codigoCategoriaVehi)
    );
END
GO

IF OBJECT_ID(N'dbo.MarcaVehiculo', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.MarcaVehiculo
    (
        codigoMarcaVehi BIGINT       IDENTITY(1,1) NOT NULL,
        marcaVehi       VARCHAR(100) NOT NULL,
        categoriaVehi   BIGINT       NOT NULL,
        CONSTRAINT PK_MarcaVehiculo PRIMARY KEY (codigoMarcaVehi),
        CONSTRAINT FK_MarcaVehiculo_CategoriaVehiculo FOREIGN KEY (categoriaVehi)
            REFERENCES dbo.CategoriaVehiculo (codigoCategoriaVehi)
    );
END
GO

IF OBJECT_ID(N'dbo.ModeloVehiculo', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ModeloVehiculo
    (
        codigoModeloVehi BIGINT       IDENTITY(1,1) NOT NULL,
        modeloVehi       VARCHAR(100) NOT NULL,
        marcaVehi        BIGINT       NOT NULL,
        CONSTRAINT PK_ModeloVehiculo PRIMARY KEY (codigoModeloVehi),
        CONSTRAINT FK_ModeloVehiculo_MarcaVehiculo FOREIGN KEY (marcaVehi)
            REFERENCES dbo.MarcaVehiculo (codigoMarcaVehi)
    );
END
GO

IF OBJECT_ID(N'dbo.Vehiculo', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Vehiculo
    (
        codigoVehi  BIGINT      IDENTITY(1,1) NOT NULL,
        patenteVehi VARCHAR(20) NOT NULL,
        estadoVehi  BIT         NOT NULL,
        cliente     BIGINT      NOT NULL,
        modeloVehi  BIGINT      NOT NULL,
        CONSTRAINT PK_Vehiculo PRIMARY KEY (codigoVehi),
        CONSTRAINT FK_Vehiculo_Cliente FOREIGN KEY (cliente)
            REFERENCES dbo.Cliente (codigoPersona),
        CONSTRAINT FK_Vehiculo_ModeloVehiculo FOREIGN KEY (modeloVehi)
            REFERENCES dbo.ModeloVehiculo (codigoModeloVehi)
    );
END
GO

/* 4. Usuarios, login, categorias y lavados */

IF OBJECT_ID(N'dbo.Usuario', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Usuario
    (
        codigoUsuario BIGINT       IDENTITY(1,1) NOT NULL,
        nombreUsuario VARCHAR(100) NOT NULL,
        [contraseña]  VARCHAR(255) NOT NULL,
        CONSTRAINT PK_Usuario PRIMARY KEY (codigoUsuario)
    );
END
GO

IF OBJECT_ID(N'dbo.Login', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Login
    (
        codigoLogin BIGINT IDENTITY(1,1) NOT NULL,
        usuario     BIGINT NOT NULL,
        CONSTRAINT PK_Login PRIMARY KEY (codigoLogin),
        CONSTRAINT FK_Login_Usuario FOREIGN KEY (usuario)
            REFERENCES dbo.Usuario (codigoUsuario)
    );
END
GO

IF OBJECT_ID(N'dbo.PrecioCategoriaLavado', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.PrecioCategoriaLavado
    (
        codigoPrecioCategoriaLavado BIGINT IDENTITY(1,1) NOT NULL,
        precioCategoriaLavado       BIGINT NOT NULL,
        CONSTRAINT PK_PrecioCategoriaLavado PRIMARY KEY (codigoPrecioCategoriaLavado)
    );
END
GO

IF OBJECT_ID(N'dbo.CategoriaLavado', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CategoriaLavado
    (
        codigoCategoriaLavado       BIGINT       IDENTITY(1,1) NOT NULL,
        descripcionLavado           VARCHAR(200) NOT NULL,
        codigoPrecioCategoriaLavado BIGINT       NULL,
        CONSTRAINT PK_CategoriaLavado PRIMARY KEY (codigoCategoriaLavado)
    );
END
GO

IF COL_LENGTH(N'dbo.CategoriaLavado', N'codigoPrecioCategoriaLavado') IS NULL
    ALTER TABLE dbo.CategoriaLavado
        ADD codigoPrecioCategoriaLavado BIGINT NULL;
GO

IF OBJECT_ID(N'dbo.EstadoLavado', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.EstadoLavado
    (
        codigoEstado      BIGINT       IDENTITY(1,1) NOT NULL,
        descripcionEstado VARCHAR(200) NOT NULL,
        estadoLavado      BIT          NOT NULL,
        CONSTRAINT PK_EstadoLavado PRIMARY KEY (codigoEstado)
    );
END
GO

IF OBJECT_ID(N'dbo.Utileria', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Utileria
    (
        codigoUtileria      BIGINT       IDENTITY(1,1) NOT NULL,
        descripcionUtileria VARCHAR(200) NOT NULL,
        estadoUtileria      BIT          NOT NULL,
        CONSTRAINT PK_Utileria PRIMARY KEY (codigoUtileria)
    );
END
GO

IF OBJECT_ID(N'dbo.FormaPago', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.FormaPago
    (
        codigoFormaPago BIGINT       IDENTITY(1,1) NOT NULL,
        formaPago       VARCHAR(100) NOT NULL,
        CONSTRAINT PK_FormaPago PRIMARY KEY (codigoFormaPago)
    );
END
GO

IF OBJECT_ID(N'dbo.Lavado', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Lavado
    (
        codigoLavado    BIGINT       IDENTITY(1,1) NOT NULL,
        fechaHoraLavado DATETIME2    NOT NULL,
        vehi            BIGINT       NOT NULL,
        categoriaLavado BIGINT       NOT NULL,
        login           BIGINT       NOT NULL,
        estado          BIGINT       NOT NULL,
        detallesLavado  VARCHAR(255) NULL,
        fechaHoraLavadoTerminado DATETIME2    NOT NULL,
        CONSTRAINT PK_Lavado PRIMARY KEY (codigoLavado),
        CONSTRAINT FK_Lavado_Vehiculo FOREIGN KEY (vehi)
            REFERENCES dbo.Vehiculo (codigoVehi),
        CONSTRAINT FK_Lavado_CategoriaLavado FOREIGN KEY (categoriaLavado)
            REFERENCES dbo.CategoriaLavado (codigoCategoriaLavado),
        CONSTRAINT FK_Lavado_Login FOREIGN KEY (login)
            REFERENCES dbo.Login (codigoLogin),
        CONSTRAINT FK_Lavado_EstadoLavado FOREIGN KEY (estado)
            REFERENCES dbo.EstadoLavado (codigoEstado)
    );
END

GO

IF OBJECT_ID(N'dbo.Pago', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Pago
    (
        codigoPago        BIGINT    IDENTITY(1,1) NOT NULL,
        codigoLavado      BIGINT    NOT NULL,
        codigoFormaPago   BIGINT    NOT NULL,
        fechaCobroLavado  DATETIME2 NOT NULL,
        CONSTRAINT PK_Pago PRIMARY KEY (codigoPago),
        CONSTRAINT UQ_Pago_CodigoLavado UNIQUE (codigoLavado),
        CONSTRAINT FK_Pago_Lavado FOREIGN KEY (codigoLavado)
            REFERENCES dbo.Lavado (codigoLavado),
        CONSTRAINT FK_Pago_FormaPago FOREIGN KEY (codigoFormaPago)
            REFERENCES dbo.FormaPago (codigoFormaPago)
    );
END
GO

IF OBJECT_ID(N'dbo.Pago', N'U') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.indexes
       WHERE name = N'UQ_Pago_CodigoLavado' AND object_id = OBJECT_ID(N'dbo.Pago')
   )
    CREATE UNIQUE INDEX UQ_Pago_CodigoLavado ON dbo.Pago (codigoLavado);
GO

IF OBJECT_ID(N'dbo.DetalleUtileria', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DetalleUtileria
    (
        codigoLavado   BIGINT NOT NULL,
        codigoUtileria BIGINT NOT NULL,
        CONSTRAINT PK_DetalleUtileria PRIMARY KEY (codigoLavado, codigoUtileria),
        CONSTRAINT FK_DetalleUtileria_Lavado FOREIGN KEY (codigoLavado)
            REFERENCES dbo.Lavado (codigoLavado) ON DELETE CASCADE,
        CONSTRAINT FK_DetalleUtileria_Utileria FOREIGN KEY (codigoUtileria)
            REFERENCES dbo.Utileria (codigoUtileria)
    );
END
GO
/* 5. Datos iniciales de catalogos */

/* CategoriaVehiculo */
SET IDENTITY_INSERT dbo.CategoriaVehiculo ON;
IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaVehiculo WHERE codigoCategoriaVehi = 43)
    INSERT INTO dbo.CategoriaVehiculo (codigoCategoriaVehi, categoriaVehi) VALUES (43, N'Camion');
IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaVehiculo WHERE codigoCategoriaVehi = 44)
    INSERT INTO dbo.CategoriaVehiculo (codigoCategoriaVehi, categoriaVehi) VALUES (44, N'Automovil');
IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaVehiculo WHERE codigoCategoriaVehi = 45)
    INSERT INTO dbo.CategoriaVehiculo (codigoCategoriaVehi, categoriaVehi) VALUES (45, N'Utilitario');
SET IDENTITY_INSERT dbo.CategoriaVehiculo OFF;
GO

/* MarcaVehiculo */
SET IDENTITY_INSERT dbo.MarcaVehiculo ON;
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 38)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (38, N'Iveco', 43);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 39)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (39, N'Mercedes Benz', 43);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 40)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (40, N'VolksWagen', 43);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 41)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (41, N'Renault', 44);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 42)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (42, N'Ford', 44);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 43)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (43, N'Nissan', 44);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 44)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (44, N'Toyota', 45);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 45)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (45, N'Peugeot', 45);
IF NOT EXISTS (SELECT 1 FROM dbo.MarcaVehiculo WHERE codigoMarcaVehi = 46)
    INSERT INTO dbo.MarcaVehiculo (codigoMarcaVehi, marcaVehi, categoriaVehi) VALUES (46, N'Citroen', 45);
SET IDENTITY_INSERT dbo.MarcaVehiculo OFF;
GO

/* ModeloVehiculo */
SET IDENTITY_INSERT dbo.ModeloVehiculo ON;
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 43)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (43, N'Daily', 38);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 44)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (44, N'Atego', 39);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 45)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (45, N'Worker', 40);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 46)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (46, N'Duster', 41);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 47)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (47, N'Fiesta', 42);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 48)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (48, N'Versa', 43);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 49)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (49, N'Hilux', 44);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 50)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (50, N'Partner', 45);
IF NOT EXISTS (SELECT 1 FROM dbo.ModeloVehiculo WHERE codigoModeloVehi = 51)
    INSERT INTO dbo.ModeloVehiculo (codigoModeloVehi, modeloVehi, marcaVehi) VALUES (51, N'Berlingo', 46);
SET IDENTITY_INSERT dbo.ModeloVehiculo OFF;
GO

/* Utileria */
IF NOT EXISTS (SELECT 1 FROM dbo.Utileria WHERE descripcionUtileria = N'Auxilio')
    INSERT INTO dbo.Utileria (descripcionUtileria, estadoUtileria) VALUES (N'Auxilio', 1);
IF NOT EXISTS (SELECT 1 FROM dbo.Utileria WHERE descripcionUtileria = N'Balizas')
    INSERT INTO dbo.Utileria (descripcionUtileria, estadoUtileria) VALUES (N'Balizas', 0);
IF NOT EXISTS (SELECT 1 FROM dbo.Utileria WHERE descripcionUtileria = N'Matafuegos')
    INSERT INTO dbo.Utileria (descripcionUtileria, estadoUtileria) VALUES (N'Matafuegos', 0);
GO

/* PrecioCategoriaLavado */
IF NOT EXISTS (SELECT 1 FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 20000)
    INSERT INTO dbo.PrecioCategoriaLavado (precioCategoriaLavado) VALUES (20000);
IF NOT EXISTS (SELECT 1 FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 30000)
    INSERT INTO dbo.PrecioCategoriaLavado (precioCategoriaLavado) VALUES (30000);
IF NOT EXISTS (SELECT 1 FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 40000)
    INSERT INTO dbo.PrecioCategoriaLavado (precioCategoriaLavado) VALUES (40000);
GO

/* FormaPago */
IF NOT EXISTS (SELECT 1 FROM dbo.FormaPago WHERE formaPago = N'Efectivo')
    INSERT INTO dbo.FormaPago (formaPago) VALUES (N'Efectivo');
IF NOT EXISTS (SELECT 1 FROM dbo.FormaPago WHERE formaPago = N'Transferencia')
    INSERT INTO dbo.FormaPago (formaPago) VALUES (N'Transferencia');
IF NOT EXISTS (SELECT 1 FROM dbo.FormaPago WHERE formaPago = N'Tarjeta')
    INSERT INTO dbo.FormaPago (formaPago) VALUES (N'Tarjeta');
GO

/* CategoriaLavado */
DECLARE @precioBasico BIGINT =
    (SELECT TOP 1 codigoPrecioCategoriaLavado FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 20000);
DECLARE @precioCompleto BIGINT =
    (SELECT TOP 1 codigoPrecioCategoriaLavado FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 30000);
DECLARE @precioPremium BIGINT =
    (SELECT TOP 1 codigoPrecioCategoriaLavado FROM dbo.PrecioCategoriaLavado WHERE precioCategoriaLavado = 40000);

IF @precioBasico IS NULL OR @precioCompleto IS NULL OR @precioPremium IS NULL
BEGIN
    ;THROW 51003, N'No se pudieron crear los precios iniciales de categoria de lavado.', 1;
END

IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaLavado WHERE descripcionLavado = N'Basico')
    INSERT INTO dbo.CategoriaLavado (descripcionLavado, codigoPrecioCategoriaLavado)
        VALUES (N'Basico', @precioBasico);
ELSE
    UPDATE dbo.CategoriaLavado
        SET codigoPrecioCategoriaLavado = @precioBasico
        WHERE descripcionLavado = N'Basico' AND codigoPrecioCategoriaLavado IS NULL;

IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaLavado WHERE descripcionLavado = N'Completo')
    INSERT INTO dbo.CategoriaLavado (descripcionLavado, codigoPrecioCategoriaLavado)
        VALUES (N'Completo', @precioCompleto);
ELSE
    UPDATE dbo.CategoriaLavado
        SET codigoPrecioCategoriaLavado = @precioCompleto
        WHERE descripcionLavado = N'Completo' AND codigoPrecioCategoriaLavado IS NULL;

IF NOT EXISTS (SELECT 1 FROM dbo.CategoriaLavado WHERE descripcionLavado = N'Premium')
    INSERT INTO dbo.CategoriaLavado (descripcionLavado, codigoPrecioCategoriaLavado)
        VALUES (N'Premium', @precioPremium);
ELSE
    UPDATE dbo.CategoriaLavado
        SET codigoPrecioCategoriaLavado = @precioPremium
        WHERE descripcionLavado = N'Premium' AND codigoPrecioCategoriaLavado IS NULL;

IF EXISTS (SELECT 1 FROM dbo.CategoriaLavado WHERE codigoPrecioCategoriaLavado IS NULL)
BEGIN
    ;THROW 51004, N'Hay categorias de lavado sin precio asignable. Resuelva las categorias antes de continuar.', 1;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = N'FK_CategoriaLavado_PrecioCategoriaLavado'
      AND parent_object_id = OBJECT_ID(N'dbo.CategoriaLavado')
)
    ALTER TABLE dbo.CategoriaLavado
        ADD CONSTRAINT FK_CategoriaLavado_PrecioCategoriaLavado
            FOREIGN KEY (codigoPrecioCategoriaLavado)
            REFERENCES dbo.PrecioCategoriaLavado (codigoPrecioCategoriaLavado);
GO

IF EXISTS (
    SELECT 1
    FROM sys.columns
    WHERE object_id = OBJECT_ID(N'dbo.CategoriaLavado')
      AND name = N'codigoPrecioCategoriaLavado'
      AND is_nullable = 1
)
    ALTER TABLE dbo.CategoriaLavado
        ALTER COLUMN codigoPrecioCategoriaLavado BIGINT NOT NULL;
GO

/* EstadoLavado */
IF NOT EXISTS (SELECT 1 FROM dbo.EstadoLavado WHERE descripcionEstado = N'En Espera')
    INSERT INTO dbo.EstadoLavado (descripcionEstado, estadoLavado) VALUES (N'En Espera', 1);
IF NOT EXISTS (SELECT 1 FROM dbo.EstadoLavado WHERE descripcionEstado = N'Lavando')
    INSERT INTO dbo.EstadoLavado (descripcionEstado, estadoLavado) VALUES (N'Lavando', 1);
IF NOT EXISTS (SELECT 1 FROM dbo.EstadoLavado WHERE descripcionEstado = N'Terminado')
    INSERT INTO dbo.EstadoLavado (descripcionEstado, estadoLavado) VALUES (N'Terminado', 1);
IF NOT EXISTS (SELECT 1 FROM dbo.EstadoLavado WHERE descripcionEstado = N'Entregado')
    INSERT INTO dbo.EstadoLavado (descripcionEstado, estadoLavado) VALUES (N'Entregado', 1);
GO

/* 6. Restricciones de unicidad */

/* Abortar si hay DNI duplicados */
IF EXISTS (
    SELECT 1 FROM dbo.Persona GROUP BY dni HAVING COUNT(*) > 1
)
BEGIN
    ;THROW 51000, N'Hay DNI duplicados en Persona. Resuelva los duplicados antes de crear UQ_Persona_Dni.', 1;
END
GO

/* Abortar si hay patentes duplicadas normalizadas */
IF EXISTS (
    SELECT 1
    FROM dbo.Vehiculo
    GROUP BY UPPER(REPLACE(REPLACE(patenteVehi, '-', ''), ' ', ''))
    HAVING COUNT(*) > 1
)
BEGIN
    ;THROW 51001, N'Hay patentes duplicadas normalizadas en Vehiculo. Resuelva los duplicados antes de crear UQ_Vehiculo_PatenteClave.', 1;
END
GO

/* Persona.dni */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'UQ_Persona_Dni' AND object_id = OBJECT_ID(N'dbo.Persona')
)
    CREATE UNIQUE INDEX UQ_Persona_Dni ON dbo.Persona (dni);
GO

/* Vehiculo.patenteClave: mayusculas, sin guiones ni espacios */
IF COL_LENGTH(N'dbo.Vehiculo', N'patenteClave') IS NULL
    ALTER TABLE dbo.Vehiculo
        ADD patenteClave AS (CAST(UPPER(REPLACE(REPLACE(patenteVehi, '-', ''), ' ', '')) AS VARCHAR(20))) PERSISTED;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'UQ_Vehiculo_PatenteClave' AND object_id = OBJECT_ID(N'dbo.Vehiculo')
)
    CREATE UNIQUE INDEX UQ_Vehiculo_PatenteClave ON dbo.Vehiculo (patenteClave);
GO

/* 7. Migracion de utilerias por lavado (bases existentes) */
IF COL_LENGTH(N'dbo.Lavado', N'utileria') IS NOT NULL
BEGIN
    DECLARE @migrar nvarchar(max) = N'
        BEGIN TRANSACTION;

        INSERT INTO dbo.DetalleUtileria (codigoLavado, codigoUtileria)
        SELECT l.codigoLavado, l.utileria
        FROM dbo.Lavado l
        WHERE l.utileria IS NOT NULL
          AND NOT EXISTS (
              SELECT 1
              FROM dbo.DetalleUtileria d
              WHERE d.codigoLavado = l.codigoLavado
                AND d.codigoUtileria = l.utileria
          );

        IF EXISTS (
            SELECT 1
            FROM dbo.Lavado l
            WHERE l.utileria IS NOT NULL
              AND NOT EXISTS (
                  SELECT 1
                  FROM dbo.DetalleUtileria d
                  WHERE d.codigoLavado = l.codigoLavado
              )
        )
        BEGIN
            ;THROW 51002, N''Hay lavados sin detalle de utileria. No se elimina Lavado.utileria.'', 1;
        END

        DECLARE @fk sysname;

        SELECT @fk = fk.name
        FROM sys.foreign_keys fk
        JOIN sys.foreign_key_columns fkc
          ON fkc.constraint_object_id = fk.object_id
        WHERE fk.parent_object_id = OBJECT_ID(N''dbo.Lavado'')
          AND COL_NAME(fkc.parent_object_id, fkc.parent_column_id) = N''utileria'';

        IF @fk IS NOT NULL
        BEGIN
            DECLARE @sql nvarchar(max);
            SET @sql = N''ALTER TABLE dbo.Lavado DROP CONSTRAINT '' + QUOTENAME(@fk);
            EXEC(@sql);
        END

        ALTER TABLE dbo.Lavado DROP COLUMN utileria;

        COMMIT TRANSACTION;
    ';

    BEGIN TRY
        EXEC(@migrar);
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
