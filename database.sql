CREATE TABLE cars (
    id SERIAL PRIMARY KEY,
    model VARCHAR(100) NOT NULL,
    daily_price INT NOT NULL,
    year INT NOT NULL
);

INSERT INTO cars (model, daily_price, year) VALUES 
('Chevrolet Cobalt', 280000, 2022), 
('Chevrolet Malibu', 520000, 2023), 
('Kia K5', 610000, 2023);
