const Settings = require('../../models/system/Settings');

class PathaoService {
  constructor() {
    this.baseUrl = 'https://api-hermes.pathao.com';
  }

  async getCredentials() {
    const settings = await Settings.getSingleton();
    const { pathaoClientId, pathaoClientSecret } = settings.business || {};
    if (!pathaoClientId || !pathaoClientSecret) {
      throw new Error('Pathao API credentials not configured');
    }
    return { clientId: pathaoClientId, clientSecret: pathaoClientSecret };
  }

  async issueToken() {
    const { clientId, clientSecret } = await this.getCredentials();

    const response = await fetch(`${this.baseUrl}/aladdin/api/v1/issue-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to issue Pathao token');
    }
    return data.access_token;
  }

  async createOrder(order, token) {
    // Format data for Pathao
    // Note: Pathao requires specific fields like store_id, sender_name, etc.
    // For now, we assume the admin has configured these or we use defaults.
    
    const payload = {
      store_id: order.pathaoStoreId || 1, // Store ID should be in settings ideally
      sender_name: 'Smart Clothing',
      sender_phone: '01XXXXXXXXX', // Should come from settings
      recipient_name: order.shippingAddress.fullName,
      recipient_phone: order.shippingAddress.phone,
      recipient_address: order.shippingAddress.addressLine1,
      recipient_city: order.shippingAddress.city,
      recipient_zone: order.shippingAddress.district, // Zone/Area
      recipient_area: order.shippingAddress.area || order.shippingAddress.district, 
      delivery_type: 48, // Normal
      item_type: 2, // Parcel
      special_instruction: order.notes || '',
      item_quantity: order.items.reduce((s, i) => s + i.quantity, 0),
      amount_to_collect: order.paymentMethod === 'cod' ? order.totalAmount : 0,
      item_description: order.items.map(i => i.productName).join(', '),
    };

    const response = await fetch(`${this.baseUrl}/aladdin/api/v1/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || data.type !== 'success') {
      throw new Error(data.message || 'Pathao booking failed');
    }
    return data.data; // contains consignment_id, tracking_code
  }
}

module.exports = new PathaoService();
