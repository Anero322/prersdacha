import { useEffect, useMemo, useState, useCallback } from 'react'
import { api, oldApi, buildEndpoint } from '../api/endpoints.js'
import { DELIVERY_STATUSES, DELIVERY_STATUS_MAP, LEGACY_STATUSES, ERROR_MESSAGES } from '../constants.js'
import DeliveryDetails from '../components/deliveries/DeliveryDetails.jsx'
import { useAuth } from '../state/AuthContext.jsx'
import { formatDate, formatTimestamp, formatTime, calculateDateDiff, isValidDate } from '../utils/format.js'


const DEFAULT_TIME_WINDOW = { start: '09:00', end: '18:00' }
const MOSCOW_COORDS = { lat: 55.7558, lon: 37.6173 }


function validateCoordinates(lat, lon) {
  if (lat < -90 || lat > 90) return 'Широта должна быть от -90 до 90'
  if (lon < -180 || lon > 180) return 'Долгота должна быть от -180 до 180'
  return null
}

function validateTimeWindow(start, end) {
  const [startH, startM] = start.split(':').map(Number)
  const [endH, endM] = end.split(':').map(Number)
  const startMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM
  if (endMinutes - startMinutes < MIN_DELIVERY_WINDOW_HOURS * 60) {
    return `Минимальное окно доставки - ${MIN_DELIVERY_WINDOW_HOURS} часа`
  }
  return null
}


function createDeliveryPoint(seq = 1) {
  return {
    sequence: seq,
    latitude: MOSCOW_COORDS.lat,
    longitude: MOSCOW_COORDS.lon,
    products: []
  }
}


const EARTH_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;

function toRadians(degrees) {
  return degrees * DEG_TO_RAD;
}

function calculateHaversineDistance(point1, point2) {
  const lat1 = toRadians(point1.latitude);
  const lon1 = toRadians(point1.longitude);
  const lat2 = toRadians(point2.latitude);
  const lon2 = toRadians(point2.longitude);
  
  const deltaLat = lat2 - lat1;
  const deltaLon = lon2 - lon1;
  
  const a = Math.sin(deltaLat / 2) ** 2 +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(deltaLon / 2) ** 2;
  
  const centralAngle = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return EARTH_RADIUS_KM * centralAngle;
}


function optimizeRoute(points) {
  if (points.length <= 2) return points
  const result = [points[0]]
  const remaining = points.slice(1)
  while (remaining.length > 0) {
    const last = result[result.length - 1]
    let nearestIdx = 0
    let nearestDist = Infinity
    for (let i = 0; i < remaining.length; i++) {
      const dist = calculateDistance(
        last.latitude, last.longitude,
        remaining[i].latitude, remaining[i].longitude
      )
      if (dist < nearestDist) {
        nearestDist = dist
        nearestIdx = i
      }
    }
    result.push(remaining.splice(nearestIdx, 1)[0])
  }
  return result
}

const createPoint = (index = 1) => ({
  sequence: index,
  latitude: '',
  longitude: '',
  products: [{ productId: '', quantity: 1 }]
})

const initialForm = {
  courierId: '',
  vehicleId: '',
  deliveryDate: '',
  timeStart: '09:00',
  timeEnd: '18:00',
  points: [createPoint(1)]
}


const initialFormExtended = {
  courierId: '',
  vehicleId: '',
  deliveryDate: '',
  timeStart: '09:00',
  timeEnd: '18:00',
  priority: 'normal',
  notes: '',
  points: [createPoint(1)]
}

// Хелперы для массовой генерации
const createGenerationPoint = (seq = 1) => ({
  sequence: seq,
  latitude: '',
  longitude: ''
})

const createGenerationDelivery = () => ({
  route: [createGenerationPoint(1)],
  products: [{ productId: '', quantity: 1 }]
})

const createGenerationDate = () => ({
  date: '',
  deliveries: [createGenerationDelivery()]
})

// Хелперы для расчета маршрута
const createRoutePoint = () => ({
  latitude: '',
  longitude: ''
})

// Разделить на хуки и компоненты
export function useDeliveriesData() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const loadDeliveries = useCallback(async (filters) => {
    setLoading(true);
    try {
      const data = await api.deliveries.list(token, filters);
      setDeliveries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);
  
  return { deliveries, loading, error, loadDeliveries };
}

// hooks/useReferences.js
export function useReferences() {
  const [couriers, setCouriers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  
  const loadReferences = useCallback(async () => {
    const [courierRes, vehicleRes, productRes] = await Promise.allSettled([
      api.users.list(token, 'courier'),
      api.vehicles.list(token),
      api.products.list(token)
    ]);
    // обработка результатов
  }, [token]);
  
  return { couriers, vehicles, products, error, loadReferences };
}

// components/DeliveryForm.jsx - вынести форму
export function DeliveryForm({ 
  initialData, 
  couriers, 
  vehicles, 
  products, 
  onSubmit 
}) {
  // логика формы
}

// components/DeliveryList.jsx - вынести список
export function DeliveryList({ 
  deliveries, 
  onSelect, 
  onEdit, 
  onDelete 
}) {
  // логика списка
}