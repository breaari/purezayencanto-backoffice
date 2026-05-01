import React, { useEffect, useState } from "react";
import { IoMdAddCircleOutline } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaRegEdit } from "react-icons/fa";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { ToastContainer, Zoom, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const Listadedescuentos = () => {
    const navigate = useNavigate();
    
    const goTo = (path) => {
        navigate(path);
    };

    const [descuentos, setDescuentos] = useState([]);

    const fetchDescuentos = async () => {
        try {
            const response = await axios.get('/descuentos');
            if (response.data.success) {
                // Ordena los descuentos por el monto mínimo de menor a mayor
                const sortedDescuentos = response.data.descuentos.sort((a, b) => a.montoMinimo - b.montoMinimo);
                setDescuentos(sortedDescuentos);
            }
        } catch (error) {
            toast.error('Error al obtener los descuentos', {
                toastId: 'fetch-error-toast',
            });
            console.error('Error al obtener los descuentos:', error);
        }
    };

    useEffect(() => {
        fetchDescuentos();
    }, []);
    
    const handleDelete = async (id) => {
        try {
            await axios.delete(`/descuentos/${id}`);
            setDescuentos((prevDescuentos) => prevDescuentos.filter(descuento => descuento.id !== id));
            toast.success('Descuento eliminado exitosamente', {
                toastId: 'delete-success-toast',
            });
        } catch (error) {
            toast.error('Error al eliminar el descuento. Por favor, inténtelo de nuevo más tarde.', {
                toastId: 'delete-error-toast',
            });
            console.error("Error al eliminar descuento:", error);
        }
    };

    return (
        <div className="w-[79%] mt-20 p-6 mq980:w-full font-molengo text-marron"> 
            <div className="flex flex-row justify-between ">
                <h1 className="font-bold text-2xl">Descuentos</h1>
                <div className="flex flex-row bg-celesteoscuro text-white text-[14px] items-center font-semibold px-2 py-1 rounded-md">
                    <IoMdAddCircleOutline />
                    <button className="ml-1" onClick={() => goTo('/admin/descuentos/agregardescuento')}>Agregar descuento</button>
                </div>
            </div>
            <div>
                <table className="w-full bg-white text-left">
                    <thead>
                        <tr>
                            <th className="py-2 border-b border-marron w-[48%]">Contenido</th>
                            <th className="py-2 border-b border-marron w-[13%]">Mínimo</th>
                            <th className="py-2 border-b border-marron w-[13%]">Porcentaje</th>
                            <th className="py-2 border-b border-marron w-[13%]">Envío gratis</th>
                            <th className="py-2 border-b border-marron w-[13%]">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                    {descuentos.map((descuento) => (
                        <tr key={descuento.id} className="border-b border-marron opacity-[80%]">
                        <td className="py-2  w-[48%] px-2">{descuento.contenido}</td>
                        <td className="py-2 w-[13%]">$ {descuento.montoMinimo}</td>
                        <td className="py-2 w-[13%]">{descuento.porcentajeDeDescuento}%</td>
                        <td className="py-2 w-[13%]">{descuento.envioGratis ? 'Sí' : 'No'}</td>
                        <td className="py-2 flex flex-row w-[13%]">{/* Añadido border-b aquí */}
                            <button className="bg-marron text-white p-2 rounded mr-2" onClick={() => goTo(`/admin/descuentos/editardescuento/${descuento.id}`)}>
                            <FaRegEdit />
                            </button>
                            <button className="bg-celesteoscuro text-white p-2 rounded" onClick={() => handleDelete(descuento.id)}>
                            <RiDeleteBin6Fill />
                            </button>
                        </td>
                        </tr>
                    ))}
                    </tbody>

                </table>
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
