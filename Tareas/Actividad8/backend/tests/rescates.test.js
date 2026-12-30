import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initDatabase, closeDatabase } from '../src/config/database.js';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  initDatabase(':memory:');
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDatabase();
});

describe('API REST — Sistema de Control de Rescate y Adopción Animal', () => {
  let createdId;

  it('GET /health responde 200 OK', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.estado, 'activo');
  });

  it('GET /rescates lista los 5 registros iniciales y su resumen', async () => {
    const res = await fetch(`${baseUrl}/rescates`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.total, 5);
    assert.equal(body.data.length, 5);
    assert.equal(body.resumen.total, 5);
  });

  it('GET /rescates/:id devuelve un expediente específico (id=1)', async () => {
    const res = await fetch(`${baseUrl}/rescates/1`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.data.codigo, 'R001');
    assert.equal(body.data.categoria, 'Perro');
  });

  it('GET /rescates/:id devuelve 404 para un ID inexistente', async () => {
    const res = await fetch(`${baseUrl}/rescates/999`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.ok, false);
  });

  it('POST /rescates crea un nuevo expediente y sanitiza etiquetas HTML (201 Created)', async () => {
    const payload = {
      titulo: '<b>Rocky</b> — Cachorro rescatado en Av. Universitaria',
      descripcion: 'Cachorro de 4 meses con leve deshidratación <script>alert(1)</script> atendido por voluntarios.',
      categoria: 'Perro',
      urgencia: 'Alta',
      estado: 'Rescatado',
      ubicacion: 'Av. Universitaria y calle 12',
      fecha_reporte: '2026-12-30',
      responsable: 'Veterinario 2',
      reportante_nombre: 'Steven Ortiz',
      reportante_correo: 'sortiz8362@utm.edu.ec'
    };

    const res = await fetch(`${baseUrl}/rescates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.ok, true);
    assert.equal(body.data.codigo, 'R006');
    assert.equal(body.data.titulo, 'Rocky — Cachorro rescatado en Av. Universitaria');
    assert.ok(!body.data.descripcion.includes('<script>'));
    createdId = body.data.id;
  });

  it('POST /rescates rechaza fauna silvestre en estado En Adopción (400 Bad Request)', async () => {
    const res = await fetch(`${baseUrl}/rescates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: 'Zarigüeya rescatada',
        descripcion: 'Ejemplar juvenil hallado en patio residencial.',
        categoria: 'Silvestre',
        urgencia: 'Media',
        estado: 'En Adopción'
      })
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.ok, false);
  });

  it('PUT /rescates/:id actualiza el estado y detalles del expediente creado (200 OK)', async () => {
    const res = await fetch(`${baseUrl}/rescates/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estado: 'En Tratamiento',
        urgencia: 'Media',
        responsable: 'Dra. Morales'
      })
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.data.estado, 'En Tratamiento');
    assert.equal(body.data.urgencia, 'Media');
    assert.equal(body.data.responsable, 'Dra. Morales');
  });

  it('GET /rescates?categoria=Perro&urgencia=Alta filtra correctamente', async () => {
    const res = await fetch(`${baseUrl}/rescates?categoria=Perro&urgencia=Alta`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.data.every((r) => r.categoria === 'Perro' && r.urgencia === 'Alta'));
  });

  it('DELETE /rescates/:id elimina el expediente de prueba y confirma 404 posterior', async () => {
    const delRes = await fetch(`${baseUrl}/rescates/${createdId}`, { method: 'DELETE' });
    const delBody = await delRes.json();
    assert.equal(delRes.status, 200);
    assert.equal(delBody.ok, true);

    const checkRes = await fetch(`${baseUrl}/rescates/${createdId}`);
    assert.equal(checkRes.status, 404);
  });
});
