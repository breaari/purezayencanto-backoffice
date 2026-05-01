import { useEffect } from "react";
import { useState } from "react";
import axios from 'axios';
import { ToastContainer, Zoom, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RiDeleteBin6Fill } from "react-icons/ri";
import { TiShoppingCart } from "react-icons/ti";
import { IoIosArrowDown } from "react-icons/io";
import { IoIosArrowUp } from "react-icons/io";

export const Listadecarritos = () => {

    const [carritos, setCarritos] = useState([]);
    const [usuarios, setUsuarios] = useState({});
    const [detallesVisibles, setDetallesVisibles] = useState({});
    const [productos, setProductos] = useState({});

    console.log("productos:", productos)

    const eliminarCarritoHandler = async (carritoId) => {
        try {
            await axios.delete(`/carrito/${carritoId}`);
            setCarritos(carritos.filter(carrito => carrito.id !== carritoId));
            toast.success('Carrito eliminado exitosamente', {
                toastId: 'delete-success-toast',
            });
        } catch (error) {
            toast.error('Error al eliminar carrito', {
                toastId: 'not-found-toast',
            });
        }
    };

    

    // useEffect(() => {
    //     const fetchCarritos = async () => {
    //         try {
    //             const response = await axios.get('/carrito');
    //             const carritos = response.data.carritos;

    //             const userRequests = carritos.map((carrito) => 
    //                 axios.get(`/usuarios/${carrito.userId}`)
    //             );

    //             const usersResponses = await Promise.all(userRequests);

    //             const usuariosMap = usersResponses.reduce((acc, response) => {
    //                 const user = response.data;
    //                 acc[user.id] = user;
    //                 return acc;
    //             }, {});

    //             setCarritos(carritos);
    //             setUsuarios(usuariosMap);
    //         } catch (error) {
    //             console.error("Error al obtener los carritos y usuarios:", error);
    //         }
    //     };

    //     fetchCarritos();
    // }, []);

    useEffect(() => {
        const fetchCarritos = async () => {
            try {
                const response = await axios.get('/carrito');
                const carritos = response.data.carritos;
    
                const userRequests = carritos.map(async (carrito) => {
                    try {
                        const userResponse = await axios.get(`/usuarios/${carrito.userId}`);
                        return { id: carrito.userId, data: userResponse.data };
                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            return { id: carrito.userId, data: { nombre: "No encontrado", id: carrito.userId } };
                        } else {
                            throw error; // Re-throw other errors
                        }
                    }
                });
    
                const usersResponses = await Promise.all(userRequests);
    
                const usuariosMap = usersResponses.reduce((acc, { id, data }) => {
                    acc[id] = data;
                    return acc;
                }, {});
    
                setCarritos(carritos);
                setUsuarios(usuariosMap);
            } catch (error) {
                console.error("Error al obtener los carritos y usuarios:", error);
            }
        };
    
        fetchCarritos();
    }, []);
    

    const fetchProductDetails = async (productId) => {
        if (productos[productId]) {
            return productos[productId];
        }

        try {
            const response = await axios.get(`/productos/${productId}`);
            const product = response.data;
            setProductos((prevState) => ({
                ...prevState,
                [productId]: product,
            }));
            return product;
        } catch (error) {
            console.error(`Error al obtener los detalles del producto ${productId}:`, error);
        }
    };

    const toggleDetallesVisibles = async (carritoId) => {
        setDetallesVisibles((prevState) => ({
            ...prevState,
            [carritoId]: !prevState[carritoId]
        }));

        if (!detallesVisibles[carritoId]) {
            const carrito = carritos.find(c => c.id === carritoId);
            for (const producto of carrito.productos) {
                await fetchProductDetails(producto.productId);
            }
        }
    };
    
    return (
        <div className="w-[79%] mt-20 mq980:w-full text-marron font-molengo">
        <div className="w-full h-full p-6">
            <h1 className="font-bold text-2xl">Carritos pendientes</h1>
            <div className="w-full flex flex-row font-semibold text-lg mt-6">
                <div className="w-[10%]"></div>
                <div className="w-[10%] hidden mq980:block"></div>
                <div  className="w-[20%] mq980:hidden">Cant. productos</div> 
                <div className="w-[50%] mq980:w-[60%] flex flex-row justify-between">
                        <div  className="w-[50%] mq980:hidden">Usuario</div> 
                        <div  className="w-[50%] mq980:w-full">Email</div> 
                </div>
                <div className="w-[20%]">Acciones</div>
            </div>
            {carritos.length > 0 ? (
                <div className="mt-4">
                    {carritos.map((carrito) => (
                        <div key={carrito.id} className="border-t py-4 my-2 w-full">
                            <div className="flex flex-row items-center">
                                <TiShoppingCart className="text-4xl w-[10%]" />
                                <p className="w-[20%] mq980:w-[10%]">{carrito.productos.length}</p>
                                {usuarios[carrito.userId] && (
                                    <div className="flex flex-row justify-between w-[50%] mq980:w-[60%]">
                                        <p className="w-[50%] mq980:hidden">{usuarios[carrito.userId].usuario}</p>
                                        <p className="w-[50%] mq980:w-full">{usuarios[carrito.userId].email}</p>
                                    </div>
                                )}
                                <div className="flex flex-row justify-start w-[20%]">
                                    <button className="bg-celesteoscuro text-white p-1 rounded mr-4"
                                        onClick={() => eliminarCarritoHandler(carrito.id)}
                                    >
                                        <RiDeleteBin6Fill className="text-[18px]" />
                                    </button>
                                    <button className="bg-marron text-white p-1 rounded"
                                        onClick={() => toggleDetallesVisibles(carrito.id)}
                                    >
                                        {detallesVisibles[carrito.id] ? (
                                            <IoIosArrowUp className="text-[18px]" />
                                        ) : (
                                            <IoIosArrowDown className="text-[18px]" />
                                        )}
                                    </button>
                                </div>
                            </div>
                            {detallesVisibles[carrito.id] && (
                                <div className="mt-4">
                                    <h3 className="font-semibold ml-9">Detalle del carrito:</h3>
                                    {carrito.productos.map((item, index) => {
                                        const productId = item.productId;
                                        const cantidad = item.cantidad;
                                        const producto = productos[productId]?.producto; // Acceso al producto

                                            return (
                                                <div key={index} className="ml-8 mt-2">
                                                    {producto ? (
                                                        <div className="flex flex-row items-center">
                                                            <div className="w-[10%]"></div>
                                                           <div className="w-[10%] mq980:w-[20%]"> 
                                                                <img 
                                                                    src={`https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}`} 
                                                                    alt={producto.name} 
                                                                    className="w-16 h-16 object-cover shadow-md"
                                                                />
                                                            </div>
                                                            <p className="font-semibold w-[20%] mq980:w-[40%]">{producto.name}</p>
                                                            <p className="w-[15%] items-center"><strong>Cantidad:</strong> {cantidad}</p>
                                                        </div>
                                                    ) : (
                                                        <p>Cargando detalles del producto...</p>
                                                    )}
                                                </div>
                                            );
                                        })} 
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className='flex justify-center items-center h-[350px]'>
                    <box-icon name='loader-circle' animation='spin' color='#049BA9' size="70px"></box-icon>
                </div>
            )}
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
    )
}