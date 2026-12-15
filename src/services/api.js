const API_URL = import.meta.env.VITE_API_URL;

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to fetch products");
  }

  return result.data;
}

export async function createPaymentOrder(productId) {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      productId,
      quantity: 1
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to create order");
  }

  return result.data;
}


export async function verifyPayment(paymentResponse) {
    const response = await fetch(`${API_URL}/payments/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(paymentResponse)
    });
  
    const result = await response.json();
  
    if (!response.ok) {
      throw new Error(result.message || "Payment verification failed");
    }
  
    return result.data;
  }
  