CREATE DATABASE x_delivery;
USE x_delivery;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100),
    email VARCHAR(100),
    senha VARCHAR(255),
    tipo ENUM('admin','representante','loja','motoboy'),
    status ENUM('ativo','bloqueado') DEFAULT 'ativo'
);

CREATE TABLE lojas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100),
    status ENUM('bloqueada','ativa') DEFAULT 'bloqueada',
    online TINYINT DEFAULT 0,
    saldo DECIMAL(10,2) DEFAULT 0
);

CREATE TABLE pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loja_id INT,
    motoboy_id INT,
    status VARCHAR(50),
    tipo_pagamento VARCHAR(20),
    precisa_retorno BOOLEAN
);