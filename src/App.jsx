
import { useEffect, useState } from "react";
import {
  getProducts,
  createPaymentOrder,
  verifyPayment
} from "./services/api";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleBuyNow = async (product) => {
    try {
      setPaying(product.id);
      setPaymentSuccess(null);
      setError("");

      // Create an order through our backend
      const order = await createPaymentOrder(product.id);

      console.log("Order received:", order);
      console.log("Razorpay SDK:", window.Razorpay);
      console.log("Checkout key:", order.keyId);

      if (!window.Razorpay) {
        throw new Error("Razorpay Checkout failed to load");
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "TinyStore",
        description: product.name,
        order_id: order.razorpayOrderId,

        handler: async function (response) {
          try {
            console.log("Payment response:", response);
        
            const result = await verifyPayment(response);
        
            console.log("Verified payment:", result);
        
            setPaymentSuccess(result);
        
            alert("Payment successful and verified!");
        
          } catch (err) {
            console.error("Verification error:", err);
        
            setError(
              "Payment completed, but verification is pending. " +
              "Please contact support if this continues."
            );
          }
        },

        modal: {
          ondismiss: function () {
            console.log("Checkout dismissed");
            console.log("Current URL:", window.location.href);
          }
        },

        theme: {
          color: "#111C33"
        }
      };

      console.log("Checkout options:", options);
      console.log("Razorpay order ID:", order.razorpayOrderId);
      console.log("Amount:", order.amount);
      console.log("Currency:", order.currency);

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        setError("Payment failed. Please try again.");
      });

      checkout.open();

    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setPaying(null);
    }
  };

  if (loading) {
    return <h2>Loading products...</h2>;
  }

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>TinyStore</h1>

      <p>Little digital products, simple purchases.</p>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {paymentSuccess && (
        <div style={{
          padding: "16px",
          marginBottom: "20px",
          background: "#e8f8ed",
          borderRadius: "10px"
        }}>
          <h2>Payment Successful!</h2>

          <p>Order ID: {paymentSuccess.orderId}</p>
          <p>Payment Status: {paymentSuccess.paymentStatus}</p>
          <p>Order Status: {paymentSuccess.orderStatus}</p>
        </div>
      )}

      <div style={{
        display: "flex",
        gap: "24px",
        flexWrap: "wrap"
      }}>
        {products.map((product) => (
          <div
            key={product.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "12px",
              padding: "20px",
              width: "240px"
            }}
          >
            <h3>{product.name}</h3>

            <p>{product.description}</p>

            <h2>
              ₹{(product.price / 100).toFixed(2)}
            </h2>

            <button
              onClick={() => handleBuyNow(product)}
              disabled={paying !== null}
            >
              {paying === product.id
                ? "Please wait..."
                : "Buy Now"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
