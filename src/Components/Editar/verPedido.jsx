import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { jsPDF } from "jspdf"; // Importamos jsPDF
import { IoMdDownload } from "react-icons/io";

export const VerPedido = () => {
  const { id } = useParams();
  const [pedido, setPedido] = useState(null);
  const [productosDetalles, setProductosDetalles] = useState([]);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const fetchPedido = async () => {
      try {
        const response = await axios.get(`/pedido/${id}`);
        const pedidoData = response.data.pedido;
        setPedido(pedidoData);

        // Obtener detalles de los productos
        const productosData = await Promise.all(
          pedidoData.pedido.map(async (producto) => {
            try {
              const productoResponse = await axios.get(`/productos/${producto.productId}`);
              return { ...productoResponse.data, cantidad: producto.cantidad };
            } catch (error) {
              if (error.response && error.response.status === 404) {
                return { id: producto.productId, nombre: "No encontrado", cantidad: producto.cantidad };
              } else {
                throw error;
              }
            }
          })
        );

        setProductosDetalles(productosData);

        // Obtener detalles del usuario si userId no es nulo
        if (pedidoData.userId !== null) {
          try {
            const usuarioResponse = await axios.get(`/usuarios/${pedidoData.userId}`);
            setUsuario(usuarioResponse.data);
          } catch (error) {
            if (error.response && error.response.status === 404) {
              setUsuario({ nombre: "No encontrado" });
            } else {
              throw error;
            }
          }
        } else {
          setUsuario({ nombre: "No especificado" });
        }
      } catch (error) {
        console.error("Error fetching pedido:", error);
      }
    };

    fetchPedido();
  }, [id]);

  if (!pedido || !usuario) {
    return (
      <div className="flex w-[79%] mq980:w-full h-screen justify-center items-center">
        <box-icon name="loader-circle" animation="spin" color="#049BA9" size="70px"></box-icon>
      </div>
    );
  }

  const calcularDescuento = (precioventa, preciopromo) => {
    if (isNaN(preciopromo) || preciopromo === null || preciopromo >= precioventa) {
      return null;
    }
    const descuento = ((precioventa - preciopromo) / precioventa) * 100;
    return Math.round(descuento);
  };

  const calcularSubtotal = (precio, cantidad) => {
    return (precio * cantidad).toFixed(2);
  };

// Función para generar el PDF
const generarPDF = () => {
    const doc = new jsPDF();
  
    // Añadir título "PARA VOS FITNESS"
    doc.setFontSize(24);
    doc.setFont("Charm", "bold");
    doc.setTextColor(128, 64, 0);
    doc.text("Pureza y Encanto", 20, 20);
  
    // Agregar espacio para que el título no esté tan pegado al contenido
    doc.setFontSize(16);
    doc.setFont("molengo", "bold");
    doc.text("Orden de compra", 20, 40);
  
    // Información del pedido
    doc.setFontSize(12);
    doc.setFont("molengo", "bold");
    doc.text("Información del pedido", 20, 50);

    doc.setFontSize(12);
    doc.setFont("molengo", "normal");

    // Primer 50%: Estado y Total
    doc.text(`Estado: ${pedido.estado}`, 20, 60);
    doc.text(`Total: $${pedido.total}`, 20, 70);

    // Segundo 50%: Fecha y Hora
    const xOffset = 120; // Este valor se ajusta para ubicar el texto en el 50% de la página
    doc.text(`Fecha: ${new Date(pedido.fecha).toLocaleDateString()}`, xOffset, 60);
    doc.text(`Hora: ${pedido.hora}`, xOffset, 70);

  
    // Información del usuario
    doc.setFontSize(12);
    doc.setFont("molengo", "bold");
    doc.text("Información del usuario", 20, 80);

    doc.setFontSize(12);
    doc.setFont("molengo", "normal");
    doc.text(`Usuario: ${usuario.usuario || "No especificado"}`, 20, 90);
    doc.text(`Email: ${usuario.email || "No especificado"}`, 20, 100);
    doc.text(`Teléfono: ${pedido.telefono || "No especificado"}`, xOffset, 90);
  
    // Detalles del pedido - encabezado de tabla
    let yOffset = 130; // Para posicionar correctamente la tabla
  
    doc.setFontSize(12);
    doc.text("Producto", 20, yOffset);
    doc.text("Valor unitario", 115, yOffset);
    doc.text("Cantidad", 150, yOffset);
    doc.text("Subtotal", 175, yOffset);
    yOffset += 10;
  
    // Dibujar una línea horizontal debajo del encabezado
    doc.setDrawColor(128, 64, 0);
    doc.line(20, yOffset, 200, yOffset);
  
    // Definir el ancho máximo de las columnas
    const maxWidth = 95; // Definir el ancho máximo para el nombre del producto

    // Listado de productos en formato tabla
    productosDetalles.forEach((producto) => {
        const precioFinal = !isNaN(producto.producto.preciopromo) && producto.producto.preciopromo !== null ? producto.producto.preciopromo : producto.producto.precioventa;
        const subtotal = calcularSubtotal(precioFinal, producto.cantidad);
      
        let nombreProducto = producto.producto.name || "No encontrado";
        
        // Ajustar el nombre del producto al espacio disponible
        let nombreProductoDividido = doc.splitTextToSize(nombreProducto, maxWidth);

        // Imprimir el nombre del producto en varias líneas si es necesario
        doc.text(nombreProductoDividido, 20, yOffset + 10);
        doc.text(`$${precioFinal}`, 115, yOffset + 10);
        doc.text(`${producto.cantidad}`, 150, yOffset + 10);
        doc.text(`$${subtotal}`, 175, yOffset + 10);
      
        yOffset += 10 * nombreProductoDividido.length; // Ajustar el desplazamiento vertical dependiendo de las líneas del nombre
    });
  
    // Total
    doc.setFontSize(14);
    doc.setFont("molengo", "bold");
    doc.text(`Total: $${pedido.total}`, 150, yOffset + 20);
  
    // Descargar el PDF
    doc.save("pedido.pdf");
};

  return (
    <div className="w-[79%] mt-20 mq980:w-full text-marron font-molengo">
      <div className="w-full h-full p-12 bg-white flex flex-col">
        <div className="flex flex-row justify-around mq980:flex-col">
          <div className="border border-marron shadow-md rounded-md p-4 mq980:mb-2">
            <h1 className="font-bold text-2xl mb-4">Detalles del pedido</h1>
            <div className=" flex flex-col">
              <div className="flex flex-row">
                <p className="mr-2"><strong>Fecha:</strong> {new Date(pedido.fecha).toLocaleDateString()}</p>
                <p><strong>Hora:</strong> {pedido.hora}</p>
              </div>
              <p><strong>Estado:</strong> {pedido.estado}</p>
              <div className="flex flex-col">
                <p><strong>Total:</strong> ${pedido.total}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col border border-marron shadow-md rounded-md p-4">
            <h1 className="font-bold text-2xl mb-4">Información del usuario</h1>
            <p><strong>Usuario:</strong> {usuario.usuario}</p>
            <p><strong>Email:</strong> {usuario.email}</p>
            <p><strong>Teléfono:</strong> {pedido.telefono}</p>
          </div>
        </div>
        <div className="flex flex-col border border-marron shadow-md rounded-md p-4 mt-12">
            <div className="flex flex-row justify-between">
                <h1 className="font-bold text-2xl">Pedido</h1>
                <button onClick={generarPDF} className="bg-celesteoscuro text-white py-1 px-4 rounded-md">Descargar PDF</button>
            </div>
             <div className=" flex flex-row w-[100%] font-bold py-4 border-b border-marron60 px-2 mq980:px-0 ">
                 <div className="flex flex-row w-[50%] mq980:hidden">
                     <div className="w-[30%]"></div>
                     <div className="w-[70%]">Nombre</div>
                 </div>  
                 <div className="w-[50%] flex flex-row mq980:w-full mq980:justify-between">
                     <div className="w-[40%] mq980:w-[30%]">Valor</div>
                     <div className="w-[30%]">Cantidad</div>
                     <div className="w-[30%]">Subtotal</div>
                 </div>
             </div>

          <div className="flex flex-col w-full p-2">
            {pedido.pedido.map((productoPedido, index) => {
              const productoDetalle = productosDetalles[index];
              const producto = productoDetalle.producto || productoDetalle;
              const descuento = calcularDescuento(productoPedido.precioVenta, productoPedido.precioPromo);
              const precioFinal = !isNaN(productoPedido.precioPromo) && productoPedido.precioPromo !== null ? productoPedido.precioPromo : productoPedido.precioVenta;
              const subtotal = calcularSubtotal(precioFinal, productoPedido.cantidad);

              return (
                <div className="flex flex-row w-full items-center p-2 border-b border-marron60 mq980:flex-col" key={index}>
                  <div className="w-[50%] flex flex-row mq980:w-full mq980:items-center">
                    <div className="w-[30%] mq980:w-auto">
                      <img
                        src={producto.imagen ? `https://back.purezayencanto.com.ar/${producto.imagen.split(',')[0]}` : ""}
                        alt={producto.name || "No encontrado"}
                        className="w-16 h-16 object-cover shadow-md"
                      />
                    </div>
                    <p className="font-semibold w-[70%] mq980:w-auto">
                      {producto.name || productoDetalle.nombre || "No encontrado"}
                    </p>
                  </div>
                  <div className="w-[50%] flex flex-row mq980:w-full mq980:justify-between">
                    <div className="w-[40%] mq980:w-auto">
                      {(!isNaN(productoPedido.precioPromo) && productoPedido.precioPromo !== null) ? (
                        <div className="flex flex-col">
                          <div className="flex flex-row">
                            <p className="text-gris line-through mq980:hidden">${productoPedido.precioVenta}</p>
                            <p className="ml-1 font-semibold">${productoPedido.precioPromo}</p>
                          </div>
                          <p className="text-green-700 mq980:hidden">{descuento !== null ? `${descuento}% de descuento` : ''}</p>
                        </div>
                      ) : (
                        <p className="font-semibold">${productoPedido.precioVenta}</p>
                      )}
                    </div>
                    <p className="font-semibold w-[30%]">{productoPedido.cantidad}</p>
                    <p className="font-semibold w-[30%]">${subtotal}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className=" flex flex-row w-[100%] py-4 px-2 ">
                 <div className="flex flex-row w-[50%] mq980:hidden">
                     <div className="w-[30%]"></div>
                     <div className="w-[70]"></div>
                 </div>  
                 <div className="w-[50%] flex flex-row mq980:w-full">
                     <div className="w-[40%]"></div>
                     <div className="w-[30%] font-bold text-xl">Total</div>
                     <div className="w-[30%] font-bold text-xl mq980:mr-2"> ${pedido.total}</div>
                 </div>
            </div>
        </div>
      </div>
    </div>
  );
};
