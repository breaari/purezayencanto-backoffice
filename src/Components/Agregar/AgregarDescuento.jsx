import React, { useState } from "react";
import { ToastContainer, Zoom, toast } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

export const AgregarDescuentos = () => {

    // Establecemos el estado de los campos del formulario
    const initialInput = {
        contenido: "",
        montoMinimo: "",
        porcentajeDescuento: 0,
        envioGratis: false,
    };

    const [input, setInput] = useState(initialInput);

    // Manejo de errores (si fuera necesario agregar validaciones)
    const initialErrors = {
        contenido: { valid: false, error: '' },
        montoMinimo: { valid: false, error: '' },
        porcentajeDescuento: { valid: true, error: '' },
    };

    const [inputError, setInputError] = useState(initialErrors);

    // Manejo de los cambios en los inputs
   

    const handleChange = async (e) => {
      const { name, value } = e.target;
    
      setInput((prevInput) => ({
        ...prevInput,
        [name]: value,
      }));
    
      // Validaciones para los campos
    
      if (name === 'contenido') {
        // No hay restricciones específicas para el contenido
        setInputError((prevInputError) => ({
          ...prevInputError,
          contenido: { valid: true, error: '' },
        }));
      }
    
      if (name === 'montoMinimo') {
        // Validar que el monto mínimo sea mayor a 0
        if (value <= 0) {
          setInputError((prevInputError) => ({
            ...prevInputError,
            montoMinimo: { valid: false, error: 'El monto mínimo debe ser mayor a 0' },
          }));
        } else {
          try {
            // Usar axios para hacer la solicitud a la API
            const response = await axios.get('/descuentos');  // O la ruta de tu API
            console.log(response.data);  // Verifica la estructura de la respuesta
    
            // Asegurarse de que la respuesta contenga el arreglo 'descuentos'
            const discounts = response.data.descuentos || [];  // Accede a la propiedad descuentos
    
            // Validar que el monto mínimo no se repita
            const isDuplicate = discounts.some((discount) => discount.montoMinimo === parseInt(value));
    
            if (isDuplicate) {
              setInputError((prevInputError) => ({
                ...prevInputError,
                montoMinimo: { valid: false, error: 'Este monto mínimo ya ha sido utilizado' },
              }));
            } else {
              setInputError((prevInputError) => ({
                ...prevInputError,
                montoMinimo: { valid: true, error: '' },
              }));
            }
          } catch (error) {
            console.error('Error al obtener descuentos:', error);
            setInputError((prevInputError) => ({
              ...prevInputError,
              montoMinimo: { valid: false, error: 'Error al verificar los descuentos existentes' },
            }));
          }
        }
      }

      if (name === 'porcentajeDescuento') {
        // Validar que el porcentaje de descuento sea un número entero entre 0 y 100
        const porcentaje = parseInt(value);
        if (isNaN(porcentaje)) {
          setInputError((prevInputError) => ({
            ...prevInputError,
            porcentajeDescuento: { valid: false, error: 'El porcentaje de descuento debe ser un número entero' },
          }));
        } else if (porcentaje < 0 || porcentaje > 100) {
          setInputError((prevInputError) => ({
            ...prevInputError,
            porcentajeDescuento: { valid: false, error: 'El porcentaje de descuento debe estar entre 0 y 100' },
          }));
        } else {
          setInputError((prevInputError) => ({
            ...prevInputError,
            porcentajeDescuento: { valid: true, error: '' },
          }));
        }
      }
    };    
      
    const handleCheckboxChange = (e) => {
        const { checked } = e.target;
        setInput((prevState) => ({
            ...prevState,
            envioGratis: checked
        }));
    };

    // Enviar el formulario
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validación de los campos
        const isValid = Object.values(inputError).every(field => field.valid);

        if (!isValid) {
            if (!toast.isActive('error-toast')) {
                toast.error('Parece que algunos campos están incompletos o son incorrectos.', {
                    toastId: 'error-toast',
                });
            }
            return;
        }

        try {
            const responseBack = await axios.post("/descuentos", input, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            toast.success('Descuento creado exitosamente', {
                toastId: 'success-toast',
            });
            setInput(initialInput); // Limpiar el formulario
        } catch (error) {
            toast.error('Error al crear descuento, intente de nuevo.', {
                toastId: 'error-toast',
            });
        }
    };

    return (
        <div className="flex items-center w-[79%] h-full justify-center mq980:w-full text-marron font-molengo">
            <div className="mt-[74px] flex flex-col items-start justify-center">
                <h1 className="flex flex-col items-start font-bold text-2xl mb-2 mt-4">Nuevo descuento</h1>
                <form onSubmit={handleSubmit} className="w-[500px] mb-4">
                    <div className="border border-marron rounded-md p-4 shadow-md">
                        {/* Contenido del Descuento */}
                        <div className="flex flex-row items-center justify-between">
                            <h2 className="text-sm my-2">Contenido del Descuento</h2>
                            <p className="text-celesteoscuro flex justify-center text-[14px]">{inputError.contenido.error}</p>
                        </div>
                        <input
                            value={input.contenido}
                            onChange={handleChange}
                            name="contenido"
                            className="text-smfocus:outline-none w-full px-2 py-1 border border-marron rounded-md"
                            placeholder="Agregá $ [monto variable] en productos para conseguir envío gratis dentro de Mar del Plata."
                            required
                        />

                        {/* Monto Mínimo de Compra */}
                        <div className="flex flex-row items-center justify-between mt-4">
                            <h2 className="text-sm my-2">Monto Mínimo de Compra</h2>
                            <p className="text-celesteoscuro flex justify-center text-[14px]">{inputError.montoMinimo.error}</p>
                        </div>
                        <input
                            type="number"
                            value={input.montoMinimo}
                            onChange={handleChange}
                            name="montoMinimo"
                            className="text-sm focus:outline-none w-full px-2 py-1 border border-marron rounded-md"
                            placeholder="50,000"
                            required
                        />

                        {/* Porcentaje de Descuento */}
                        <div className="flex flex-row items-center justify-between mt-4">
                            <h2 className="text-sm my-2">Porcentaje de Descuento</h2>
                            <p className="text-celesteoscuro flex justify-center text-[14px]">{inputError.porcentajeDescuento.error}</p>
                        </div>
                        <input
                            type="number"
                            value={input.porcentajeDescuento}
                            onChange={handleChange}
                            name="porcentajeDescuento"
                            className="text-sm focus:outline-none w-full px-2 py-1 border border-marron rounded-md"
                            placeholder="0"
                        />

                        {/* Envío Gratis */}
                        <div className="flex flex-row items-center justify-between mt-4">
                            <label className="flex text-sm py-4">¿Aplica Envío Gratis?</label>
                            <input
                                type="checkbox"
                                name="envioGratis"
                                checked={input.envioGratis}
                                onChange={handleCheckboxChange}
                            />
                        </div>

                        {/* Botón de Enviar */}
                        <div className="flex flex-col justify-center items-end my-2">
                            <button className="bg-celesteoscuro text-white rounded-md text-sm py-1 px-2 mb-6">
                                Crear Descuento
                            </button>
                        </div>
                    </div>
                </form>

                {/* ToastContainer para mostrar mensajes */}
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
        </div>
    );
};
