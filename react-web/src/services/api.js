import axios from 'axios';
const http = axios.create({ baseURL: '/api', timeout: 10000 });
const data = request => request.then(r => r.data);
const resource = name => ({
  all: () => data(http.get(`/${name}`)),
  one: id => data(http.get(`/${name}/${id}`)),
  save: item => data(item.id ? http.put(`/${name}/${item.id}`, item) : http.post(`/${name}`, item)),
  remove: id => data(http.delete(`/${name}/${id}`))
});
export const products = resource('products');
export const categories = resource('categories');
export const inventory = {
  get: () => data(http.get('/inventory')),
  adjust: body => data(http.post('/inventory/adjust', body))
};
export const errorText = e => e.response?.data?.message || 'Cannot reach the server. Check that the API is running.';
