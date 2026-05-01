import React, { useState, useEffect } from "react";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { ToastContainer, Zoom, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const EditarDescuento = () => {
   
    const { id } = useParams();  // Obtener el ID del descuento desde la URL
    const [descuento, setDescuento] = useState({
        contenido: "",
        montoMinimo: "",
        porcentajeDescuento: 0,
        envioGratis: false,
    });
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDescuentoData = async () => {
            try {
                const response = await axios.get(`/descuentos/${id}`);  // Obtener el descuento por ID
                setDescuento(response.data.descuento);
            } catch (error) {
                setError("Error al obtener los datos del descuento.");
                console.error("Error fetching descuento data:", error);
            }
        };
        fetchDescuentoData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setDescuento((prevDescuento) => ({
            ...prevDescuento,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSaveChanges = async () => {
        try {
            await axios.put(`/descuentos/${id}`, descuento, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            toast.success('Descuento actualizado exitosamente', {
                toastId: 'success-toast',
            });
            setTimeout(() => {
                navigate('/admin/descuentos');  // Redirigir a la lista de descuentos
            }, 3000);
        } catch (error) {
            toast.error('Error al actualizar el descuento.', {
                toastId: 'error-toast',
            });
            console.error("Error updating descuento data:", error);
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!descuento) {
        return <div>Cargando...</div>;
    }

    return (
        <div className="flex items-center w-[79%] h-full justify-center mq980:w-full font-molengo text-marron">
            <div className="mt-[74px] flex flex-col items-start justify-center">
                <h1 className="flex flex-col items-start font-bold text-2xl mb-2 mt-4">Editar descuento</h1>
                <div className="border border-marron rounded-md p-4 shadow-md w-[500px]  mb-4 mq980:w-full">
                    {/* Contenido del Descuento */}
                    <div className="flex flex-row items-center justify-between">
                        <h2 className="text-sm my-2">Contenido del Descuento</h2>
                    </div>
                    <label className="border-marron border rounded-md py-1 flex flex-row justify-between">
                        <input
                            type="text"
                            name="contenido"
                            value={descuento.contenido}
                            onChange={handleChange}
                            className="text-sm px-2 w-full focus:outline-none"
                        />
                    </label>

                    {/* Monto Mínimo de Compra */}
                    <div className="flex flex-row items-center justify-between mt-4">
                        <h2 className="text-sm my-2">Monto Mínimo de Compra</h2>
                    </div>
                    <label className="border-marron border rounded-md py-1 flex flex-row justify-between">
                        <input
                            type="number"
                            name="montoMinimo"
                            value={descuento.montoMinimo}
                            onChange={handleChange}
                            className="text-sm px-2 w-full focus:outline-none"
                        />
                    </label>

                    {/* Porcentaje de Descuento */}
                    <div className="flex flex-row items-center justify-between mt-4">
                        <h2 className="text-sm my-2">Porcentaje de Descuento</h2>
                    </div>
                    <label className="border-grismedio border rounded-md py-1 flex flex-row justify-between">
                        <input
                            type="number"
                            name="porcentajeDescuento"
                            value={descuento.porcentajeDescuento}
                            onChange={handleChange}
                            className="text-sm px-2 w-full focus:outline-none"
                        />
                    </label>

                    {/* Envío Gratis */}
                    <div className="flex flex-row items-center justify-between mt-4">
                        <label className="flex text-sm py-4">¿Aplica Envío Gratis?</label>
                        <input
                            type="checkbox"
                            name="envioGratis"
                            checked={descuento.envioGratis}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {/* Botón de Guardar Cambios */}
                <button
                    onClick={handleSaveChanges}
                    className="bg-celesteoscuro text-white rounded-md text-sm py-1 px-2 mb-6"
                >
                    Guardar cambios
                </button>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                limit={1}
                queue={false}
                theme="colored"
                transition={Zoom}
            />
        </div>
    );
};
