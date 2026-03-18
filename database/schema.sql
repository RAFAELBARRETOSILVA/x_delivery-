ALTER TABLE usuarios ADD latitude FLOAT;
ALTER TABLE usuarios ADD longitude FLOAT;
ALTER TABLE usuarios ADD online INT DEFAULT 0;

ALTER TABLE pedidos ADD motoboy_id INT;