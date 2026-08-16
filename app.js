const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JSON_FILE_PATH = path.join(__dirname, 'datos.json');

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

// Leer JSON auxiliar
const leerJSON = () => {
    const rawData = fs.readFileSync(JSON_FILE_PATH, 'utf8');
    return JSON.parse(rawData);
};

// Guardar JSON auxiliar
const guardarJSON = (data) => {
    fs.writeFileSync(JSON_FILE_PATH, JSON.stringify(data, null, 4), 'utf8');
};

// Ruta API para entregar el catálogo JSON al cliente
app.get('/datos.json', (req, res) => {
    try {
        const catalog = leerJSON();
        res.json(catalog);
    } catch (err) {
        res.status(500).json({ error: 'Error al leer el archivo JSON' });
    }
});


// GET: Mostrar catálogo y formulario de edición
app.get('/', (req, res) => {
    try {
        const catalog = leerJSON();
        const editId = req.query.editId ? parseInt(req.query.editId) : null;
        const productoEditar = editId ? catalog.products.find(p => p.id === editId) : null;

        res.render('formulario', {
            products: catalog.products,
            categories: catalog.productCategories,
            productoEditar,
            mensaje: null
        });
    } catch (err) {
        res.status(500).send('Error al leer el archivo JSON');
    }
});

// Ruta para renderizar la carta digital
app.get('/carta', (req, res) => {
    res.render('carta');
});

// POST: Crear o Editar Producto
app.post('/guardar-producto', (req, res) => {
    try {
        const catalog = leerJSON();
        const { id, name, price, productCategoryId, type, isAvailable, image } = req.body;

        const productoData = {
            isAvailable: isAvailable === 'true',
            description: null,
            id: id ? parseInt(id) : Date.now(), // Genera un ID nuevo si no existe
            name,
            type: type || "",
            position: id ? undefined : Date.now() * 1000,
            price: parseFloat(price),
            productCategoryId: parseInt(productCategoryId),
            productGroups: [],
            sellAlone: true,
            image: image || "img/productos/cafe/cafe-cappuccino.webp"
        };

        if (id) {
            // Editar producto existente
            const index = catalog.products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                catalog.products[index] = { ...catalog.products[index], ...productoData };
            }
        } else {
            // Agregar nuevo producto
            catalog.products.push(productoData);
        }

        guardarJSON(catalog);

        res.render('formulario', {
            products: catalog.products,
            categories: catalog.productCategories,
            productoEditar: null,
            mensaje: id ? '¡Producto actualizado correctamente!' : '¡Producto agregado correctamente!'
        });
    } catch (err) {
        res.status(500).send('Error al guardar los datos en el JSON');
    }
});

// POST: Eliminar Producto
app.post('/eliminar-producto', (req, res) => {
    try {
        const catalog = leerJSON();
        const { id } = req.body;

        catalog.products = catalog.products.filter(p => p.id !== parseInt(id));
        guardarJSON(catalog);

        res.redirect('/');
    } catch (err) {
        res.status(500).send('Error al eliminar el producto');
    }
});

app.listen(PORT, () => {
    console.log(`Servidor activo en http://localhost:${PORT}`);
});