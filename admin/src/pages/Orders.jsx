import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { backendUrl, currency } from "../constants";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);

  const fetchAllOrders = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.post(
        `${backendUrl}/api/order/list`,
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  }, [token]);

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(
        `${backendUrl}/api/order/status`,
        { orderId, status: event.target.value },
        { headers: { token } }
      );
      if (response.data.success) {
        await fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await axios.post(
          `${backendUrl}/api/order/list`,
          {},
          { headers: { token } }
        );
        if (!cancelled) {
          if (response.data.success) {
            setOrders(response.data.orders);
          } else {
            toast.error(response.data.message);
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          toast.error(error.message);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div>
      <h3 className="text-lg font-medium mb-4">Gestion des commandes</h3>
      {orders.length === 0 ? (
        <p className="text-gray-500">Aucune commande trouvée.</p>
      ) : (
        <div>
          {orders.map((order, index) => (
            <div
              key={order._id || index}
              className="grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 mt-3 md:my-4 text-xs sm:text-sm text-gray-700"
            >
              <img className="w-12" src={assets.parcel} alt="Commande" loading="lazy" />

              <div>
                <div>
                  {order.items?.map((item, i) => (
                    <p key={i} className="py-0.5">
                      {item.name} x {item.quantity}{" "}
                      <span className="text-gray-500">({item.size})</span>
                      {i < order.items.length - 1 && ","}
                    </p>
                  ))}
                </div>
                <p className="mt-3 mb-2 font-medium">
                  {order.address?.firstName} {order.address?.lastName}
                </p>
                <div>
                  <p>{order.address?.street},</p>
                  <p>
                    {order.address?.city}, {order.address?.state},{" "}
                    {order.address?.country}, {order.address?.zipcode}
                  </p>
                </div>
                <p>{order.address?.phone}</p>
              </div>

              <div>
                <p className="text-sm sm:text-[15px]">Articles : {order.items?.length || 0}</p>
                <p className="mt-3">Méthode : {order.paymentMethod}</p>
                <p>Paiement : {order.payment ? "Effectué" : "En attente"}</p>
                <p>Date : {new Date(order.date).toLocaleDateString("fr-FR")}</p>
              </div>

              <p className="text-sm sm:text-[15px] font-medium">
                {order.amount} {currency}
              </p>

              <select
                onChange={(event) => statusHandler(event, order._id)}
                value={order.status}
                className="p-2 font-semibold border border-gray-300 rounded"
                aria-label="Statut de la commande"
              >
                <option value="Order Placed">Commande passée</option>
                <option value="Packing">Emballage</option>
                <option value="Shipped">Expédiée</option>
                <option value="Out for delivery">En livraison</option>
                <option value="Delivered">Livrée</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
