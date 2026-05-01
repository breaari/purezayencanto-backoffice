import React, { useEffect, useState } from "react";
import { IoMdAddCircleOutline } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { RiDeleteBin6Fill } from "react-icons/ri";
import axios from 'axios';
import { ToastContainer, Zoom, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SearchProductos } from "../NavBar/searchProductos";
import { getSubcategorias } from "../Hooks/getSubcategorias";
import { getCategorias } from "../Hooks/getCategorias";
import { ImportarExcel } from "./importarExcel";
import { jsPDF } from "jspdf";
import { LuLoader2 } from "react-icons/lu";
import { FiBold } from "react-icons/fi";

export const Listadeproductos = () => {
    const [productos, setProductos] = useState([]);
    const [query, setQuery] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [subcategorias, setSubcategorias] = useState([]);
    const [selectedCategoria, setSelectedCategoria] = useState("");
    const [selectedSubcategoria, setSelectedSubcategoria] = useState("");
    const [selectedStock, setSelectedStock] = useState("");
    const [showFilter, setShowFilter] = useState(false);
    const navigate = useNavigate();

    console.log("productos", productos)

    const goTo = (path) => {
        navigate(path);
    };      

    useEffect(() => {
        const fetchData = async () => {
          const cate = await getCategorias();
          setCategorias(cate);
        };
      
        fetchData();
      }, []);

      useEffect(() => {
        const fetchSubcategorias = async () => {
          try {
            if (selectedCategoria) {
              const subcategoriasData = await getSubcategorias(selectedCategoria);
              setSubcategorias(subcategoriasData);
            }
          } catch (error) {
            console.error('Error al obtener las subcategorías:', error);
          }
        };
      
        fetchSubcategorias();
      }, [selectedCategoria]);

    
    const fetchProductos = async (query = '', categoria = '', subcategoria = '', stock = '') => {
        try {
            let url = '/productos/search';
            const params = new URLSearchParams();
    
            if (query) params.append('q', query);
            if (categoria) params.append('categoriaId', categoria);
            if (subcategoria) params.append('subcategoriaId', subcategoria);
            if (stock) params.append('stock', stock);
    
            if (params.toString()) {
                url += `?${params.toString()}`;
            } else {
                url = '/productos';
            }
    
            const response = await axios.get(url);
            if (response.data.success) {
                const productosData = response.data.productos;
                const productosWithStockJs = productosData.map(producto => {
                    // Verificar si stock es una cadena antes de intentar parsearla
                    let stockJs;
                    try {
                        stockJs = typeof producto.stock === 'string' ? JSON.parse(producto.stock) : producto.stock;
                    } catch (e) {
                        console.error('Error parsing stock JSON:', e);
                        stockJs = producto.stock; // Dejar el valor original si ocurre un error
                    }
                    return { ...producto, stock: stockJs };
                });
                const sortedProductos = productosWithStockJs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setProductos(sortedProductos);
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                toast.error('No se encontraron productos que coincidan con la búsqueda', {
                    toastId: 'not-found-toast',
                });
                setSelectedCategoria("");
                setSelectedSubcategoria("");
                setSelectedStock("");
                setQuery("");
                setShowFilter(false);
            } else {
                console.error('Error al obtener los productos:', error);
            }
        }
    };
    
  
    useEffect(() => {
        fetchProductos();
      }, []);
    
    useEffect(() => {
        fetchProductos("", selectedCategoria, selectedSubcategoria, selectedStock);
      }, [ selectedCategoria, selectedSubcategoria, selectedStock]);
      
      const handleSearch = async (e) => {
        e.preventDefault();
        fetchProductos(query);
      };
    
    const handleChangeCategoria = async (e) => {
    setSelectedCategoria(e.target.value);
    
    try {
      const subcategoriasData = await getSubcategorias(value);
      setSubcategorias(subcategoriasData);
    } catch (error) {
      console.error('Error al obtener las subcategorías:', error);
    }
  };

  const handleChangeSubcategoria = (e) => {
    setSelectedSubcategoria(e.target.value);
  };

  const handleChangeStock = (e) => {
    setSelectedStock(e.target.value);
  };

  const handleResetFilter = () => {
    setSelectedCategoria("");
    setSelectedStock("");
    setSelectedSubcategoria("");
    setShowFilter(false)
  };

const toggleFilter = () => {
  
  if (showFilter) {
    setShowFilter(false)
  } else {
    setShowFilter(true)
  }
};

    const handleStockChange = async (productId, newStock) => {
        try {
            await updateProducto(productId, { stock: newStock });
        } catch (error) {
            console.error('Error al actualizar el stock del producto:', error);
        }
    };
  

    // Función para manejar el cambio en el precio de compra
const handlePrecioCompraChange = async (productId, newPrecioCompra) => {
    try {
        // Actualizar solo el campo de precio de compra
        await updateProducto(productId, {
            preciocompra: newPrecioCompra,
        });
    } catch (error) {
        console.error('Error al actualizar el precio de compra del producto:', error);
    }
};

// Función para manejar el cambio en el precio de venta
const handlePrecioVentaChange = async (productId, newPrecioVenta) => {
    try {
        // Actualizar solo el campo de precio de venta
        await updateProducto(productId, { 
            precioventa: newPrecioVenta
        });
    } catch (error) {
        console.error('Error al actualizar el precio de venta del producto:', error);
    }
};

// Función para manejar el cambio en el precio promocional
const handlePrecioPromoChange = async (productId, newPrecioPromo) => {
    try {
        const updatedProduct = productos.find(producto => producto.id === productId);

        if (updatedProduct) {
            // Determinar el valor correcto de preciopromo
            const preciopromoValue = newPrecioPromo ? parseFloat(newPrecioPromo) : null;

            // Actualizar optimistamente el precio promocional en la UI
            const updatedProductos = productos.map(producto =>
                producto.id === productId ? { ...producto, preciopromo: preciopromoValue } : producto
            );
            setProductos(updatedProductos);

            // Enviar la solicitud para actualizar el producto en el backend
            await updateProducto(productId, { preciopromo: preciopromoValue });
        }
    } catch (error) {
        console.error('Error al actualizar el precio promocional del producto:', error);
    }
};

// Función para actualizar un producto
const updateProducto = async (productId, newData) => {
    try {
        const currentProduct = productos.find(producto => producto.id === productId);
        if (!currentProduct) {
            throw new Error('Producto no encontrado');
        }

        // Crear un objeto con solo los campos que han cambiado
        const updatedData = {
            ...currentProduct,
            ...newData,
            stock: typeof newData.stock === 'object' ? JSON.stringify(newData.stock) : currentProduct.stock,
            precioventa: newData.precioventa !== undefined ? (isNaN(parseFloat(newData.precioventa)) ? currentProduct.precioventa : parseFloat(newData.precioventa)) : currentProduct.precioventa,
            preciocompra: newData.preciocompra !== undefined ? (isNaN(parseFloat(newData.preciocompra)) ? currentProduct.preciocompra : parseFloat(newData.preciocompra)) : currentProduct.preciocompra,
            preciopromo: newData.preciopromo !== undefined ? (isNaN(parseFloat(newData.preciopromo)) ? null : parseFloat(newData.preciopromo)) : currentProduct.preciopromo
        };

        await axios.put(`/productos/${productId}`, updatedData);

        const updatedProductos = productos.map(producto =>
            producto.id === productId ? updatedData : producto
        );
        setProductos(updatedProductos);
    } catch (error) {
        console.error('Error al actualizar el producto:', error);
    }
};
    
    const handleDelete = async (id) => {
        try {
            await axios.delete(`/productos/${id}`);
            setProductos((prevProductos) => prevProductos.filter(producto => producto.id !== id));
            toast.success('Producto eliminado exitosamente', {
                toastId: 'delete-success-toast',
            });
        } catch (error) {
            toast.error('Error al eliminar el producto. Por favor, inténtelo de nuevo más tarde.', {
                toastId: 'delete-error-toast',
            });
            console.error("Error al eliminar el producto:", error);
        }
    };

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        console.log("inslodasda:", isLoading);
    }, [isLoading]);

    // Aquí estarían las fuentes codificadas en base64
    const charmRegular = 'data:font/truetype;base64,...'; // Reemplazar con los datos de la fuente
    const charmBold = 'data:font/truetype;base64,...'; // Reemplazar con los datos de la fuente
    const molengoRegular = 'data:font/truetype;base64,...'; // Reemplazar con los datos de la fuente
   
    // const generarCatalogoPDF = async (productos) => {

    //     setIsLoading(true);
    //     console.log("acá arrancaaaaaaaaaaaa", isLoading) // Iniciar el estado de carga

    //     if (!Array.isArray(productos)) {
    //         console.error("Los productos deben ser un array.");
    //         return; // Detener la ejecución si no es un array
    //     }
    
    //     // Obtener la fecha actual en formato dd-mm-yyyy
    //     const today = new Date();
    //     const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}`;
    
    //     const doc = new jsPDF();

    //     // Asegúrate de cargar las fuentes 'Charm' y 'Molengo' antes de usarlas
    //     doc.addFileToVFS('Charm-Regular.ttf', charmRegular); // Agrega la fuente como base64
    //     doc.addFileToVFS('Charm-Bold.ttf', charmBold);
    //     doc.addFont('Charm-Regular.ttf', 'Charm', 'normal');
    //     doc.addFont('Charm-Bold.ttf', 'Charm', 'bold');

    //     doc.addFileToVFS('Molengo-Regular.ttf', molengoRegular); // Agrega la fuente como base64
    //     doc.addFont('Molengo-Regular.ttf', 'Molengo', 'normal');

    //     // Configurar el tamaño de la fuente y el color marrón para el título
    //     doc.setFontSize(24);
    //     doc.setFont("Charm", "bold");
    //     doc.setTextColor(128, 64, 0); // Color marrón en formato RGB

    //     // Agregar el título con la fecha al lado
    //     doc.text(`Pureza & Encanto ${formattedDate}`, 10, 15);

    //     doc.setFontSize(10);
    //     doc.setFont("molengo", "bold");
    //     doc.setTextColor(128, 64, 0); 
    
    //     const pageWidth = doc.internal.pageSize.width;  // Ancho total de la página
    //     const margin = 10;  // Márgenes
    //     const imgWidth = (pageWidth - margin * 5) / 4;  // Ancho de cada imagen (25% del ancho de la página, considerando margen entre productos)
    //     const imgHeight = imgWidth;  // Altura igual al ancho para hacer la imagen cuadrada
    //     const productSpacing = 10;  // Espacio entre productos
    
    //     let yOffset = 20;  // Mover un poco hacia abajo para no pisar el título y la fecha
    //     console.log("y acá??", isLoading) // Iniciar el estado de carga
    
    //     const addProductToPDF = async (producto, xOffset) => {
    //         try {
    //             // Verificar si la imagen es válida y formatearla
    //             const imagenUrl = producto.imagen ? `https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}` : '';
    //             if (imagenUrl) {
    //                 await doc.addImage(imagenUrl, "JPEG", xOffset, yOffset, imgWidth, imgHeight);
    //             } else {
    //                 console.error("Imagen no disponible para el producto:", producto.name);
    //                 doc.text("Imagen no disponible", xOffset, yOffset);
    //             }
    
    //             // Verificar y formatear el precio
    //             const precioVenta = parseFloat(producto.precioventa);
    //             if (isNaN(precioVenta)) {
    //                 console.error("Precio de venta no válido para el producto:", producto.name);
    //             }
    
    //             // doc.setFontSize(10);  // Reducir el tamaño del texto del nombre
    //             // doc.setFont("helvetica", "bold");
    
    //             // Ajustar el nombre del producto para que no se desborde
    //             const nameText = producto.name || "Nombre no disponible";
    //             const nameLines = doc.splitTextToSize(nameText, imgWidth); // Ajusta el texto al ancho de la columna
    
    //             doc.text(nameLines, xOffset, yOffset + imgHeight + 5);  // Ajuste del nombre debajo de la imagen
    
    //             // Ajustar el precio debajo del nombre
    //             const precioText = `$${precioVenta.toFixed(2)}`;
    //             doc.setFontSize(10);  // Reducir tamaño del precio
    //             doc.setFont("molengo", "normal");
    //             doc.text(precioText, xOffset, yOffset + imgHeight + 5 + (nameLines.length * 5)); // Ajuste de la posición del precio según el nombre
    
    //         } catch (error) {
    //             console.error("Error al procesar la imagen o producto:", error);
    //         }
    //     };
    
    //     // Recorrer todos los productos y agregarlos al PDF, cuatro productos por fila
    //     for (let i = 0; i < productos.length; i++) {
    //         const producto = productos[i];
    
    //         // Calcular la posición X para los cuatro productos por fila (25% de ancho por cada producto)
    //         const xOffset = margin + (i % 4) * (imgWidth + productSpacing);
    
    //         await addProductToPDF(producto, xOffset);
    
    //         // Si ya hemos colocado cuatro productos, mover a la siguiente línea
    //         if (i % 4 === 3) {
    //             yOffset += imgHeight + 30;  // Ajustar el salto de línea (puedes cambiar este valor si es necesario)
    //         }
    
    //         // Verificar si es necesario agregar una nueva página
    //         if (yOffset > 270) {
    //             doc.addPage();
    //             yOffset = 20;
    //         }
    //     }
    
    //     // Guardar el PDF con el nombre de archivo deseado que incluye la fecha
    //     doc.save(`Pureza&Encanto-${formattedDate}.pdf`);

    //     setIsLoading(false); // Terminar el estado de carga
    //     console.log("acá terminaaaaaa", isLoading)
    // };
  
    const ordenarProductos = (productos) => {
        return productos.sort((a, b) => {
            // Comparar categorías, tratando los casos vacíos
            if (a.categoriaId !== b.categoriaId) {
                if (!a.categoriaId) return 1; // Si a.categoriaId está vacío, colócalo al final
                if (!b.categoriaId) return -1; // Si b.categoriaId está vacío, colócalo al final
                return a.categoriaId.localeCompare(b.categoriaId);
            }
    
            // Comparar subcategorías, tratando los casos vacíos
            if (a.subcategoriaId !== b.subcategoriaId) {
                if (!a.subcategoriaId) return 1; // Si a.subcategoriaId está vacío, colócalo al final
                if (!b.subcategoriaId) return -1; // Si b.subcategoriaId está vacío, colócalo al final
                return a.subcategoriaId.localeCompare(b.subcategoriaId);
            }
    
            return a.name.localeCompare(b.name);
        });
    };
    
    
    const generarCatalogoPDF = async (productos) => {
        setIsLoading(true);
    
        if (!Array.isArray(productos)) {
            console.error("Los productos deben ser un array.");
            return;
        }
    
        // Ordenar productos
        const productosOrdenados = ordenarProductos(productos);
    
        // Obtener la fecha actual en formato dd-mm-yyyy
        const today = new Date();
        const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}`;
    
        const doc = new jsPDF();

        doc.addFileToVFS('Charm-Regular.ttf', charmRegular); // Agrega la fuente como base64
        doc.addFileToVFS('Charm-Bold.ttf', charmBold);
        doc.addFont('Charm-Regular.ttf', 'Charm', 'normal');
        doc.addFont('Charm-Bold.ttf', 'Charm', 'bold');

        doc.addFileToVFS('Molengo-Regular.ttf', molengoRegular); // Agrega la fuente como base64
        doc.addFont('Molengo-Regular.ttf', 'Molengo', 'normal');

        doc.setFontSize(24);
        doc.setTextColor(128, 64, 0);
        doc.setFont("Charm", "bold");
    
        // Agregar el título con la fecha al lado
        doc.text(`Pureza & Encanto ${formattedDate}`, 10, 15);
    
        const pageWidth = doc.internal.pageSize.width;
        const margin = 10;
        const imgWidth = (pageWidth - margin * 5) / 4;
        const imgHeight = imgWidth;
        const productSpacing = 10;
    
        let yOffset = 20;
    
        const addProductToPDF = async (producto, xOffset) => {
            try {
                const imagenUrl = producto.imagen ? `https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}` : '';
                if (imagenUrl) {
                    await doc.addImage(imagenUrl, "JPEG", xOffset, yOffset, imgWidth, imgHeight);
                } else {
                    console.error("Imagen no disponible para el producto:", producto.name);
                    doc.text("Imagen no disponible", xOffset, yOffset);
                }
    
                const precioVenta = parseFloat(producto.precioventa);
                if (isNaN(precioVenta)) {
                    console.error("Precio de venta no válido para el producto:", producto.name);
                }
    
                doc.setFontSize(10);
                doc.setFont("molengo", "bold");
    
                const nameText = producto.name || "Nombre no disponible";
                const nameLines = doc.splitTextToSize(nameText, imgWidth);
    
                doc.text(nameLines, xOffset, yOffset + imgHeight + 5);
    
                const precioText = `$${precioVenta.toFixed(2)}`;
                doc.setFontSize(10);
                doc.setFont("Molengo", "normal");
                doc.text(precioText, xOffset, yOffset + imgHeight + 5 + (nameLines.length * 5));
    
            } catch (error) {
                console.error("Error al procesar la imagen o producto:", error);
            }
        };
    
        for (let i = 0; i < productosOrdenados.length; i++) {
            const producto = productosOrdenados[i];
    
            const xOffset = margin + (i % 4) * (imgWidth + productSpacing);
    
            await addProductToPDF(producto, xOffset);
    
            if (i % 4 === 3) {
                yOffset += imgHeight + 30;
            }
    
            if (yOffset > 270) {
                doc.addPage();
                yOffset = 20;
            }
        }
    
        doc.save(`purezayencanto-${formattedDate}.pdf`);
    
        setIsLoading(false);
    };
    
    

    return (
        <div className="w-[79%] mq980:w-full mt-20 font-molengo text-marron"> 
            <div className="w-full h-full p-6">
                <div className="flex flex-row bg-white justify-between">
                    <h1 className="font-bold text-2xl">Productos</h1>
                    <div className="flex flex-row bg-celesteoscuro text-white text-[14px] items-center font-semibold px-2 py-1 rounded-md">
                        <IoMdAddCircleOutline />
                        <button className="ml-1" onClick={() => goTo('/admin/listadeproductos/agregarproductos')}>Agregar producto</button>
                    </div>
                </div>
                <div>
                        <ImportarExcel></ImportarExcel>
                </div>
                <div className="flex flex-row items-center space-x-2">
                <button 
                    onClick={() => generarCatalogoPDF(productos)} 
                    className="bg-celesteoscuro font-semibold text-14 text-white py-1 px-2 rounded-md flex items-center hover:scale-95"
                >
                    Descargar catálogo
                   
                    
                </button>
                             {isLoading ? (
                        <div className="text-black text-xl">
                            <span className="animate-spin">
                                <LuLoader2 />
                            </span>
                        </div>
                    ) : null}
              
                </div>
                <div>
                   <SearchProductos  query={query}
                                    setQuery={setQuery}
                                    handleSearch={handleSearch}
                                    categorias={categorias}
                                    selectedCategoria= {selectedCategoria} 
                                    subcategorias={subcategorias}
                                    selectedSubcategoria={selectedSubcategoria}
                                    selectedStock={selectedStock}
                                    handleChangeCategoria={handleChangeCategoria}
                                    handleChangeSubcategoria={handleChangeSubcategoria}
                                    handleChangeStock={handleChangeStock}
                                    toggleFilter={toggleFilter}
                                    showFilter={showFilter}
                                    handleResetFilter={handleResetFilter}
                    /> 
                </div>
                <div className="mq980:hidden flex flex-row justify-start font-bold text-lg px-4">
                    <div className="w-[35%] border-b border-marron py-2">Producto</div>
                    <div className="w-[15%] border-b border-marron py-2">Stock</div>
                    <div className="w-[15%] border-b border-marron py-2">Compra</div>
                    <div className="w-[15%] border-b border-marron py-2">Venta</div>
                    <div className="w-[15%] border-b border-marron py-2">Promocional</div>
                    <div className="w-[5%] border-b border-marron py-2"></div>
                </div>
              
            <div className="mt-4">
    {productos.map(producto => (
            <div>
                <div className="hidden mq980:block flex-row p-4 my-4 rounded-sm py-2 border-b border-marron bg-white w-full">
                <div className="flex flex-row justify-start h-full w-full">
                    <div className="flex flex-row w-full mb-2">
                        <div className="w-[25%]">
                        <img 
                            src={producto.imagen ? `https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}` : ''} 
                            alt={producto.name} 
                            className="w-16 h-16 object-cover"
                        />
                       </div> 
                        <div className="w-[75%]">
                        <Link to={`/admin/listadeproductos/editarproducto/${producto.id}`} className="flex-1">
                            <h3 className=" font-semibold px-2 truncate max-w-[250px]">{producto.name}</h3>
                        </Link>
                        <div className="flex flex-row justify-between">
                            <div className="flex flex-col px-2">
                                <a className="text-sm font-semibold text-marron">Stock</a>
                                <label className={`${producto.stock.limitado === "0" || producto.stock.limitado === 0 ? 'border-celesteoscuro' : ''}  border-marron border rounded-md p-1 flex items-center text-sm w-[60px]`}>
                                    <input 
                                        min={0}
                                        max={10000000}
                                        type="number" 
                                        value={producto.stock.infinito ? '' : producto.stock.limitado}
                                        onChange={(e) => {
                                            const inputValue = e.target.value;
                                            let newStock = {};

                                            if (inputValue === '') {
                                                newStock = { infinito: true, limitado: '' };
                                            } else {
                                                newStock = { infinito: false, limitado: inputValue };
                                            }

                                            handleStockChange(producto.id, newStock);
                                        }} 
                                        className={`${producto.stock.limitado === "0" || producto.stock.limitado === 0 ? 'text-celesteoscuro' : ''} text-sm px-2 w-[50px] focus:outline-none no-spinners`}
                                    />
                                </label>
                            </div> 
                            <div className="flex flex-col px-2">
                                <a className="text-sm font-semibold text-marron">Precio compra</a>
                                <label className="border-marron border rounded-md p-1 flex items-center text-sm w-[100px]">$
                                    <input 
                                        min={0}
                                        max={10000000}
                                        type="number" 
                                        value={producto.preciocompra} 
                                        onChange={(e) => handlePrecioCompraChange(producto.id, e.target.value)}
                                        className="text-sm px-2 w-[80px] focus:outline-none" 
                                    />
                                </label>
                            </div>
                            <div className="flex items-end">
                                <button className="bg-celesteoscuro text-white p-1 rounded"
                                    onClick={() => handleDelete(producto.id)}
                                >
                                    <RiDeleteBin6Fill className="text-[18px]"/>
                                </button>
                            </div> 
                        </div>
                        </div>
                    </div>
                        
                    </div>
                </div>

            <div key={producto.id} className="mq980:hidden flex flex-row p-4 my-4 rounded-md py-2 border-b border-marron bg-white w-full">
                <div className="flex flex-row justify-start h-full w-full">
                    <div className="flex flex-row w-[35%] mb-2">
                        <img 
                            src={producto.imagen ? `https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}` : ''} 
                            alt={producto.name} 
                            className="w-16 h-16 object-cover"
                        />
                        <Link to={`/admin/listadeproductos/editarproducto/${producto.id}`}>
                            <h3 className="text-lg font-semibold px-2 ">{producto.name}</h3>
                        </Link>
                    </div>
                    <div className="w-[15%]">
                        <label className={`${producto.stock.limitado === "0" || producto.stock.limitado === 0 ? 'border-celesteoscuro' : ''}  border-marron border rounded-md p-1 flex items-center text-sm w-[100px]`}>
                            <input 
                                min={0}
                                max={10000000}
                                type="number" 
                                value={producto.stock.infinito ? '' : producto.stock.limitado}
                                onChange={(e) => {
                                    const inputValue = e.target.value;
                                    let newStock = {};

                                    if (inputValue === '') {
                                        newStock = { infinito: true, limitado: '' };
                                    } else {
                                        newStock = { infinito: false, limitado: inputValue };
                                    }

                                    handleStockChange(producto.id, newStock);
                                }} 
                                className={`${producto.stock.limitado === "0" || producto.stock.limitado === 0 ? 'text-celesteoscuro' : ''} text-sm px-2 w-[80px] focus:outline-none no-spinners`}
                            />
                        </label>
                    </div>
                    <div className="w-[15%]">
                        <label className="border-marron border rounded-md p-1 flex items-center text-sm w-[100px]">$
                            <input 
                                min={0}
                                max={10000000}
                                type="number" 
                                value={producto.preciocompra} 
                                onChange={(e) => handlePrecioCompraChange(producto.id, e.target.value)}
                                className="text-sm px-2 w-[80px] focus:outline-none" 
                            />
                        </label>
                    </div>
                    <div className="w-[15%]">
                        <label className="border-marron border rounded-md p-1 flex items-center text-sm w-[100px]">$
                            <input
                                min={0}
                                max={10000000} 
                                type="number" 
                                value={producto.precioventa} 
                                className="text-sm px-2 w-[80px] focus:outline-none" 
                                onChange={(e) => handlePrecioVentaChange(producto.id, e.target.value)}
                            />
                        </label>
                    </div>
                    <div className="w-[15%]">
                        <label className="border-marron border rounded-md p-1 flex items-center text-sm w-[100px]">
                            <input 
                                min={0}
                                max={10000000}
                                type="number" 
                                value={producto.preciopromo === '' ? '' : parseFloat(producto.preciopromo)} 
                                onChange={(e) => handlePrecioPromoChange(producto.id, e.target.value)}
                                className="text-sm px-2 w-[80px] focus:outline-none" 
                            />
                        </label>
                    </div>
                    <div className="w-[5%]">
                        <button className="bg-celesteoscuro text-white p-1 rounded"
                            onClick={() => handleDelete(producto.id)}
                        >
                            <RiDeleteBin6Fill className="text-[18px]"/>
                        </button>
                    </div>
                </div>
            </div>
            </div>
    ))}
</div>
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
