import React, { useState } from "react";
import { Accordion, Button, Table } from "react-bootstrap";
import ModalEdit from "./ModalEdit";
import ModalDelete from "./ModalDelete";

const LoadedPeople = ({ people }) => {
  const [edit, setEdit] = useState(false);
  const [user, setUser] = useState({});
  const [showDelete, setShowDelete] = useState(false);

  const handlerEdit = (userData) => {
    setUser(userData);
    setEdit(true);
  };

  const handlerDelete = (userData) => {
    setUser(userData);
    setShowDelete(true);
  };

  const closeDelete = () => setShowDelete(false);
  const closeEdit = () => setEdit(false);
  return (
    <>
      <Accordion>
        <Accordion.Item eventKey="0">
          <Accordion.Header>Jueces / Auditores cargados</Accordion.Header>
          <Accordion.Body>
            {people && people.length > 0 ? (
              <div className="table-responsive">
                <Table striped bordered hover>
                  <thead>
                    <tr className="text-center">
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Categoría Asignada</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {people.map((l, idx) =>
                      l.role != 0 ? (
                        <tr key={idx}>
                          <td>{l.name}</td>
                          <td>{l.email}</td>
                          <td>{l.role == 1 ? "Juez" : "Auditor"}</td>

                          <td>
                            {l.role === 1 ? (
                              <ul>
                                {l.categories.map((c, i) => {
                                  return <li key={i}>{c}</li>;
                                })}
                              </ul>
                            ) : (
                              "n/a"
                            )}
                          </td>
                          <td className="text-center">
                            <Button
                              variant="warning"
                              onClick={() => handlerEdit(l)}
                            >
                              <svg
                                stroke="currentColor"
                                fill="currentColor"
                                strokeWidth="0"
                                viewBox="0 0 20 20"
                                aria-hidden="true"
                                height="1.5em"
                                width="1.5em"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"></path>
                              </svg>
                            </Button>{" "}
                            <Button
                              variant="danger"
                              onClick={() => handlerDelete(l)}
                            >
                              <svg
                                stroke="currentColor"
                                fill="currentColor"
                                strokeWidth="0"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                                height="1.5em"
                                width="1.5em"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.5 4.478v.227a48.816 48.816 0 013.878.512.75.75 0 11-.256 1.478l-.209-.035-1.005 13.07a3 3 0 01-2.991 2.77H8.084a3 3 0 01-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 01-.256-1.478A48.567 48.567 0 017.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 013.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 013.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 00-6 0v-.113c0-.794.609-1.428 1.364-1.452zm-.355 5.945a.75.75 0 10-1.5.058l.347 9a.75.75 0 101.499-.058l-.346-9zm5.48.058a.75.75 0 10-1.498-.058l-.347 9a.75.75 0 001.5.058l.345-9z"
                                  clipRule="evenodd"
                                ></path>
                              </svg>
                            </Button>
                          </td>
                        </tr>
                      ) : null
                    )}
                  </tbody>
                </Table>
              </div>
            ) : (
              "No hay datos cargados"
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
      <br />
      {user && Object.values(user).length > 0 && edit ? (
        <ModalEdit show={edit} handlerClose={closeEdit} userData={user} />
      ) : null}

      {user && Object.values(user).length > 0 && showDelete ? (
        <ModalDelete show={showDelete} onHide={closeDelete} user={user} />
      ) : null}
    </>
  );
};

export default LoadedPeople;
