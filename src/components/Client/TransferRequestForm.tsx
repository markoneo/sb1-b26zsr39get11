import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MapPin, Calendar, Clock, Users, Car, Plane, FileText, CheckCircle, Phone, Mail, User } from 'lucide-react';

const carTypeOptions = [
  { value: 'standard', label: 'Standard – 3 people, 4 luggage' },
  { value: 'executive', label: 'Executive – 3 people, 3 luggage' },
  { value: 'van', label: 'Van – 7 people, 8 luggage' },
  { value: 'premium', label: 'Premium – 2 people, 2 luggage' }
];

interface TransferRequestFormProps {
  onSuccess?: () => void;
}

const TransferRequestForm: React.FC<TransferRequestFormProps> = ({ onSuccess }) => {
  console.log('TransferRequestForm component rendered');

  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    pickupAddress: '',
    dropoffAddress: '',
    pickupDate: '',
    pickupTime: '',
    passengerCount: '',
    vehicleType: '',
    flightNumber: '',
    childSeat: false,
    boosterSeat: false,
    specialNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const pickupInputRef = useRef<HTMLInputElement>(null);
  const dropoffInputRef = useRef<HTMLInputElement>(null);
  const pickupAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const dropoffAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initAutocomplete = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

      console.log('=== TransferRequestForm: Initializing Google Places Autocomplete ===');
      console.log('API Key present:', !!apiKey);
      console.log('Pickup input ref current:', !!pickupInputRef.current);
      console.log('Dropoff input ref current:', !!dropoffInputRef.current);

      if (!apiKey) {
        console.error('Google Maps API key is not configured in environment variables');
        return;
      }

      if (!pickupInputRef.current || !dropoffInputRef.current) {
        console.warn('Input refs not available yet, retrying...');
        setTimeout(initAutocomplete, 100);
        return;
      }

      try {
        console.log('Loading Google Maps API with Places library using new functional API...');

        if (!window.google || !window.google.maps) {
          const script = document.createElement('script');
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async`;
          script.async = true;
          script.defer = true;

          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        console.log('Google Maps API loaded successfully');

        if (!isMounted) return;

        const disableAutocompleteOnNonAddressFields = () => {
          const phoneInputs = document.querySelectorAll('input[type="tel"], input[name="phoneNumber"], input[type="email"], input[name="email"]');
          phoneInputs.forEach((input) => {
            if (window.google?.maps?.event) {
              google.maps.event.clearInstanceListeners(input);
            }
            input.setAttribute('autocomplete', 'chrome-off');
            (input as HTMLInputElement).addEventListener('focus', (e) => {
              const pacContainers = document.querySelectorAll('.pac-container');
              pacContainers.forEach(container => {
                if (container instanceof HTMLElement) {
                  container.style.display = 'none';
                }
              });
            });
          });
        };

        if (pickupInputRef.current && window.google?.maps?.places) {
          console.log('Creating pickup autocomplete...');
          pickupInputRef.current.setAttribute('data-autocomplete-enabled', 'true');

          const pickupAutocomplete = new google.maps.places.Autocomplete(
            pickupInputRef.current,
            {
              fields: ['formatted_address', 'name', 'geometry']
            }
          );

          pickupAutocomplete.addListener('place_changed', () => {
            const place = pickupAutocomplete.getPlace();
            console.log('Pickup place selected:', place);

            const address = place.formatted_address || place.name || '';
            if (address) {
              setFormData(prev => ({
                ...prev,
                pickupAddress: address
              }));
            }
          });

          pickupAutocompleteRef.current = pickupAutocomplete;
          console.log('Pickup autocomplete initialized successfully');
        }

        if (dropoffInputRef.current && window.google?.maps?.places) {
          console.log('Creating dropoff autocomplete...');
          dropoffInputRef.current.setAttribute('data-autocomplete-enabled', 'true');

          const dropoffAutocomplete = new google.maps.places.Autocomplete(
            dropoffInputRef.current,
            {
              fields: ['formatted_address', 'name', 'geometry']
            }
          );

          dropoffAutocomplete.addListener('place_changed', () => {
            const place = dropoffAutocomplete.getPlace();
            console.log('Dropoff place selected:', place);

            const address = place.formatted_address || place.name || '';
            if (address) {
              setFormData(prev => ({
                ...prev,
                dropoffAddress: address
              }));
            }
          });

          dropoffAutocompleteRef.current = dropoffAutocomplete;
          console.log('Dropoff autocomplete initialized successfully');
        }

        setTimeout(disableAutocompleteOnNonAddressFields, 100);
        setTimeout(disableAutocompleteOnNonAddressFields, 500);
        setTimeout(disableAutocompleteOnNonAddressFields, 1000);

        const observer = new MutationObserver(() => {
          disableAutocompleteOnNonAddressFields();
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class']
        });

        console.log('=== Google Places Autocomplete initialization complete ===');
      } catch (error) {
        console.error('Error loading Google Maps API:', error);
      }
    };

    initAutocomplete();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!user) {
      setError('You must be logged in to submit a request');
      setLoading(false);
      return;
    }

    try {
      const { data, error: insertError } = await supabase
        .from('transfer_requests')
        .insert([{
          client_id: user.id,
          pickup_location: formData.pickupAddress,
          dropoff_location: formData.dropoffAddress,
          pickup_date: formData.pickupDate,
          pickup_time: formData.pickupTime,
          passengers: parseInt(formData.passengerCount),
          vehicle_type: formData.vehicleType,
          client_full_name: formData.fullName,
          client_phone: formData.phoneNumber,
          client_email: formData.email,
          child_seat: formData.childSeat,
          booster_seat: formData.boosterSeat,
          flight_number: formData.flightNumber || null,
          special_notes: formData.specialNotes || null,
          luggage: 0,
          status: 'pending'
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          fullName: '',
          phoneNumber: '',
          email: '',
          pickupAddress: '',
          dropoffAddress: '',
          pickupDate: '',
          pickupTime: '',
          passengerCount: '',
          vehicleType: '',
          flightNumber: '',
          childSeat: false,
          boosterSeat: false,
          specialNotes: ''
        });
        onSuccess?.();
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h2>
          <p className="text-gray-600">
            Your transfer request has been posted to the marketplace.
            Drivers will start submitting their offers shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl">
      <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 sm:px-8 py-4 sm:py-6 rounded-t-2xl">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Submit Transfer Request</h2>
        <p className="text-sm sm:text-base text-green-100">Post your request and receive offers from drivers</p>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-8 space-y-4 sm:space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div>
          <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
            <User className="w-4 h-4 mr-2" />
            Full Name *
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            autoComplete="off"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Enter your full name"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Phone className="w-4 h-4 mr-2" />
              Phone Number *
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
              autoComplete="off"
              data-form-type="other"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="+1 234 567 8900"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Mail className="w-4 h-4 mr-2" />
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="off"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="your@email.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="w-4 h-4 mr-2" />
              Pick-up Address *
            </label>
            <input
              ref={pickupInputRef}
              type="text"
              name="pickupAddress"
              value={formData.pickupAddress}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter pick-up location"
              autoComplete="off"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="w-4 h-4 mr-2" />
              Drop-off Address *
            </label>
            <input
              ref={dropoffInputRef}
              type="text"
              name="dropoffAddress"
              value={formData.dropoffAddress}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter destination"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="w-4 h-4 mr-2" />
              Date *
            </label>
            <input
              type="date"
              name="pickupDate"
              value={formData.pickupDate}
              onChange={handleChange}
              required
              autoComplete="off"
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Clock className="w-4 h-4 mr-2" />
              Time *
            </label>
            <input
              type="time"
              name="pickupTime"
              value={formData.pickupTime}
              onChange={handleChange}
              required
              autoComplete="off"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Users className="w-4 h-4 mr-2" />
              Passengers *
            </label>
            <input
              type="number"
              name="passengerCount"
              value={formData.passengerCount}
              onChange={handleChange}
              required
              autoComplete="off"
              min="1"
              max="20"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Number of passengers"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <Car className="w-4 h-4 mr-2" />
              Car Type *
            </label>
            <select
              name="vehicleType"
              value={formData.vehicleType}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Select car type</option>
              {carTypeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
            <Plane className="w-4 h-4 mr-2" />
            Flight Number <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            name="flightNumber"
            value={formData.flightNumber}
            onChange={handleChange}
            autoComplete="off"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="e.g., BA123, LH456"
          />
        </div>

        <div>
          <label className="flex items-center text-sm font-semibold text-gray-700 mb-4">
            👶 Child Safety Requirements <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors cursor-pointer">
              <input
                type="checkbox"
                name="childSeat"
                checked={formData.childSeat}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
              />
              <div className="ml-3">
                <div className="font-medium text-gray-800">Child Seat</div>
                <div className="text-xs text-gray-600">For children under 4 years</div>
              </div>
            </label>

            <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors cursor-pointer">
              <input
                type="checkbox"
                name="boosterSeat"
                checked={formData.boosterSeat}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
              />
              <div className="ml-3">
                <div className="font-medium text-gray-800">Booster Seat</div>
                <div className="text-xs text-gray-600">For children 4-8 years</div>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
            <FileText className="w-4 h-4 mr-2" />
            Special Notes <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <textarea
            name="specialNotes"
            value={formData.specialNotes}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            placeholder="Any special requirements or notes for the driver..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 px-6 rounded-lg font-semibold text-white transition-all duration-200 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting Request...' : 'Submit Transfer Request'}
        </button>
      </form>
    </div>
  );
};

export default TransferRequestForm;
