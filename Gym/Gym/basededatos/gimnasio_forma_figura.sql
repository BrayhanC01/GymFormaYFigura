USE gimnasio_forma_figura;

CREATE TABLE roles (
    id_rol      INT AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(50) NOT NULL,
    descripcion VARCHAR(255)
) ENGINE=InnoDB;


-- Tabla de usuarios

CREATE TABLE usuarios (
    id_usuario       INT AUTO_INCREMENT PRIMARY KEY,
    id_rol           INT NOT NULL,
    nombres          VARCHAR(100) NOT NULL,
    apellidos        VARCHAR(100) NOT NULL,
    correo           VARCHAR(120) NOT NULL UNIQUE,
    telefono         VARCHAR(30),
    nombre_usuario   VARCHAR(60) NOT NULL UNIQUE,
    contrasena       VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    estado           VARCHAR(20) NOT NULL DEFAULT 'activo',
    fecha_registro   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
) ENGINE=InnoDB;


-- Tabla de planes de membresia

CREATE TABLE planes_membresia (
    id_plan        INT AUTO_INCREMENT PRIMARY KEY,
    nombre         VARCHAR(60) NOT NULL,
    precio_mensual DECIMAL(10,2) NOT NULL,
    descripcion    TEXT
) ENGINE=InnoDB;


-- Tabla de membresias

CREATE TABLE membresias (
    id_membresia INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario   INT NOT NULL,
    id_plan      INT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin    DATE NOT NULL,
    estado       VARCHAR(20) NOT NULL DEFAULT 'activa',
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_plan)    REFERENCES planes_membresia(id_plan)
) ENGINE=InnoDB;


-- Tabla de pagos

CREATE TABLE pagos (
    id_pago      INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario   INT NOT NULL,
    monto        DECIMAL(10,2) NOT NULL,
    metodo_pago  VARCHAR(50) NOT NULL,
    estado       VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    fecha_pago   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;


-- Tabla de entrenadores

CREATE TABLE entrenadores (
    id_entrenador INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario    INT NOT NULL,
    especialidad  VARCHAR(120),
    biografia     TEXT,
    disponible    TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;


-- Tabla de clases

CREATE TABLE clases (
    id_clase      INT AUTO_INCREMENT PRIMARY KEY,
    id_entrenador INT NOT NULL,
    nombre        VARCHAR(100) NOT NULL,
    descripcion   TEXT,
    duracion_min  INT NOT NULL DEFAULT 60,
    capacidad     INT NOT NULL DEFAULT 20,
    nivel         VARCHAR(30) NOT NULL DEFAULT 'principiante',
    FOREIGN KEY (id_entrenador) REFERENCES entrenadores(id_entrenador)
) ENGINE=InnoDB;


-- Tabla de horarios de clase

CREATE TABLE horarios_clase (
    id_horario   INT AUTO_INCREMENT PRIMARY KEY,
    id_clase     INT NOT NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_fin    DATETIME NOT NULL,
    cupos        INT NOT NULL,
    FOREIGN KEY (id_clase) REFERENCES clases(id_clase)
) ENGINE=InnoDB;


-- Tabla de reservas

CREATE TABLE reservas (
    id_reserva     INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario     INT NOT NULL,
    id_horario     INT NOT NULL,
    fecha_reserva  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado         VARCHAR(20) NOT NULL DEFAULT 'confirmada',
    FOREIGN KEY (id_usuario)  REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_horario)  REFERENCES horarios_clase(id_horario)
) ENGINE=InnoDB;


-- Tabla de progreso fisico

CREATE TABLE progreso_fisico (
    id_progreso INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario  INT NOT NULL,
    fecha       DATE NOT NULL,
    peso_kg     DECIMAL(5,2),
    altura_cm   DECIMAL(5,2),
    notas       TEXT,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;


-- Tabla de notificaciones

CREATE TABLE notificaciones (
    id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario      INT NOT NULL,
    titulo          VARCHAR(120) NOT NULL,
    contenido       TEXT NOT NULL,
    leida           TINYINT(1) NOT NULL DEFAULT 0,
    fecha_creacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;


-- Tabla de mensajes

CREATE TABLE mensajes (
    id_mensaje      INT AUTO_INCREMENT PRIMARY KEY,
    id_remitente    INT NOT NULL,
    id_destinatario INT NOT NULL,
    contenido       TEXT NOT NULL,
    leido           TINYINT(1) NOT NULL DEFAULT 0,
    fecha_envio     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_remitente)    REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_destinatario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;


-- Tabla de referidos

CREATE TABLE referidos (
    id_referido  INT AUTO_INCREMENT PRIMARY KEY,
    id_referidor INT NOT NULL,
    id_referido_nuevo INT NOT NULL,
    estado       VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    fecha        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_referidor)     REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_referido_nuevo) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
