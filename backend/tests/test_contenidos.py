"""Servicios del contenido educativo."""


def test_listar_y_filtrar(cliente, auth):
    todos = cliente.get("/api/v1/contenidos", headers=auth).get_json()
    assert todos["total"] == 2 and todos["leidos"] == 0
    intermedios = cliente.get("/api/v1/contenidos?categoria=INTERMEDIO", headers=auth).get_json()
    assert [c["titulo"] for c in intermedios["contenidos"]] == ["Wallets y seguridad"]
    assert cliente.get("/api/v1/contenidos?categoria=EXPERTO", headers=auth).status_code == 422


def test_marcar_como_leido_es_idempotente(cliente, auth):
    primera = cliente.post("/api/v1/contenidos/1/consultas", headers=auth)
    segunda = cliente.post("/api/v1/contenidos/1/consultas", headers=auth)
    assert primera.status_code == 201 and primera.get_json()["nueva"] is True
    assert segunda.status_code == 200 and segunda.get_json()["nueva"] is False
    assert cliente.get("/api/v1/contenidos/1", headers=auth).get_json()["contenido"]["consultado"]
    assert cliente.get("/api/v1/contenidos", headers=auth).get_json()["leidos"] == 1


def test_contenido_inexistente(cliente, auth):
    assert cliente.get("/api/v1/contenidos/99", headers=auth).status_code == 404
    assert cliente.post("/api/v1/contenidos/99/consultas", headers=auth).status_code == 404
