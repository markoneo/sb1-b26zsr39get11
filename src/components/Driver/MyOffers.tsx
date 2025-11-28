import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MapPin, Calendar, Clock, Euro, CheckCircle, XCircle, AlertCircle, Car, Phone, Mail, Baby, Plane, MessageCircle, ChevronDown, ChevronUp, Users, Luggage } from 'lucide-react';

interface OfferWithRequest {
  id: string;
  request_id: string;
  driver_id: string;
  vehicle_id: string;
  price: number;
  status: string;
  created_at: string;
  transfer_requests: {
    pickup_location: string;
    dropoff_location: string;
    pickup_date: string;
    pickup_time: string;
    passengers: number;
    luggage: number;
    vehicle_type: string;
    status: string;
    client_id: string;
    accepted_offer_id?: string | null;
    client_full_name?: string | null;
    client_phone?: string | null;
    client_email?: string | null;
    child_seat?: boolean;
    booster_seat?: boolean;
    flight_number?: string;
    special_notes?: string;
  };
  vehicles?: {
    make: string;
    model: string;
    year: number | null;
    vehicle_type: string;
  };
  client_profile?: {
    full_name: string;
    phone: string | null;
  };
}

const MyOffers: React.FC = () => {
  const { user } = useAuth();
  const [offers, setOffers] = useState<OfferWithRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOfferId, setExpandedOfferId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === 'driver') {
      fetchOffers();

      const subscription = supabase
        .channel('driver-offers')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'offers',
            filter: `driver_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Offer change detected:', payload);
            fetchOffers();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchOffers = async () => {
    try {
      console.log('Fetching offers for driver:', user?.id);

      const { data: offersData, error: offersError } = await supabase
        .from('offers')
        .select(`
          id,
          request_id,
          driver_id,
          vehicle_id,
          price,
          status,
          created_at,
          transfer_requests!offers_request_id_fkey (
            pickup_location,
            dropoff_location,
            pickup_date,
            pickup_time,
            passengers,
            luggage,
            vehicle_type,
            status,
            client_id,
            accepted_offer_id,
            client_full_name,
            client_phone,
            client_email,
            child_seat,
            booster_seat,
            flight_number,
            special_notes
          ),
          vehicles (
            make,
            model,
            year,
            vehicle_type
          )
        `)
        .eq('driver_id', user?.id)
        .order('created_at', { ascending: false });

      console.log('Fetched offers data:', offersData);
      console.log('Offers error:', offersError);

      if (offersError) throw offersError;

      if (!offersData || offersData.length === 0) {
        setOffers([]);
        setLoading(false);
        return;
      }

      const acceptedOffers = offersData.filter(offer => offer.status === 'accepted');

      if (acceptedOffers.length > 0) {
        const clientIds = acceptedOffers.map(offer => offer.transfer_requests.client_id);
        const { data: clientProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, phone')
          .in('id', clientIds);

        if (!profilesError && clientProfiles) {
          const profilesMap = new Map(clientProfiles.map(p => [p.id, p]));

          const enrichedOffers = offersData.map(offer => ({
            ...offer,
            client_profile: offer.status === 'accepted'
              ? profilesMap.get(offer.transfer_requests.client_id)
              : undefined
          }));

          setOffers(enrichedOffers);
        } else {
          setOffers(offersData);
        }
      } else {
        setOffers(offersData);
      }
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to cancel this offer?')) return;

    try {
      const { error } = await supabase
        .from('offers')
        .delete()
        .eq('id', offerId);

      if (error) throw error;
      setOffers(offers.filter(offer => offer.id !== offerId));
    } catch (error: any) {
      console.error('Error cancelling offer:', error);
      alert(error.message || 'Failed to cancel offer');
    }
  };

  const getStatusIcon = (status: string, requestStatus?: string) => {
    if (status === 'accepted') {
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    } else if (status === 'rejected') {
      return <XCircle className="w-5 h-5 text-red-600" />;
    } else {
      return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusText = (status: string, requestStatus?: string) => {
    if (status === 'accepted') {
      return { text: 'Accepted! 🎉', color: 'text-green-600' };
    } else if (status === 'rejected') {
      return { text: 'Rejected', color: 'text-red-600' };
    } else {
      return { text: 'Pending', color: 'text-yellow-600' };
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading your offers...</p>
        </div>
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <Euro className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Offers Yet</h3>
          <p className="text-gray-600">
            You haven't submitted any offers yet. Check available requests to start bidding!
          </p>
        </div>
      </div>
    );
  }

  const acceptedOffers = offers.filter(offer => offer.status === 'accepted' && offer.transfer_requests);
  const pendingOffers = offers.filter(offer => offer.status === 'pending' && offer.transfer_requests);
  const rejectedOffers = offers.filter(offer => offer.status === 'rejected' && offer.transfer_requests);

  console.log('Rendering MyOffers - Total offers:', offers.length);
  console.log('Accepted offers:', acceptedOffers.length);
  console.log('Pending offers:', pendingOffers.length);
  console.log('Rejected offers:', rejectedOffers.length);

  return (
    <div className="space-y-6">
      {/* Accepted Offers */}
      {acceptedOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Accepted Offers</h2>
            <p className="text-green-100">Congratulations! Your offer was accepted.</p>
          </div>

          <div className="p-8 space-y-4">
            {acceptedOffers.map((offer) => {
              const isExpanded = expandedOfferId === offer.id;

              return (
                <div key={offer.id} className="border border-green-200 bg-green-50 rounded-lg overflow-hidden">
                  <div
                    className="p-6 cursor-pointer hover:bg-green-100 transition-colors duration-200"
                    onClick={() => setExpandedOfferId(isExpanded ? null : offer.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-3">
                          {getStatusIcon(offer.status)}
                          <span className="font-semibold text-green-700">Offer Accepted!</span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-start space-x-2">
                            <MapPin className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm">
                              <div className="font-medium text-gray-900">From: {offer.transfer_requests.pickup_location}</div>
                              <div className="text-gray-700">To: {offer.transfer_requests.dropoff_location}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 text-sm text-gray-700">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4 text-green-600" />
                              <span>{offer.transfer_requests.pickup_date}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4 text-green-600" />
                              <span>{offer.transfer_requests.pickup_time}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 ml-4">
                        <div className="text-right">
                          <div className="text-xl font-bold text-green-700">
                            €{offer.price}
                          </div>
                          <div className="text-sm text-green-600">Your winning bid</div>
                        </div>

                        <button className="text-green-700 hover:text-green-800 transition-colors duration-200">
                          {isExpanded ? (
                            <ChevronUp className="w-6 h-6" />
                          ) : (
                            <ChevronDown className="w-6 h-6" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-6 pb-6 space-y-4 border-t border-green-200 pt-4 bg-white">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 className="font-semibold text-blue-900 mb-3 flex items-center">
                          <Phone className="w-5 h-5 mr-2" />
                          Client Contact Information
                        </h5>
                        <div className="space-y-2">
                          {offer.transfer_requests.client_full_name && (
                            <div className="flex items-start">
                              <span className="text-sm font-medium text-blue-900 w-20">Name:</span>
                              <span className="text-sm text-blue-800 flex-1">{offer.transfer_requests.client_full_name}</span>
                            </div>
                          )}
                          {offer.transfer_requests.client_phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 text-blue-600 mr-2" />
                              <a href={`tel:${offer.transfer_requests.client_phone}`} className="text-sm text-blue-800 hover:underline">
                                {offer.transfer_requests.client_phone}
                              </a>
                            </div>
                          )}
                          {offer.transfer_requests.client_email && (
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 text-blue-600 mr-2" />
                              <a href={`mailto:${offer.transfer_requests.client_email}`} className="text-sm text-blue-800 hover:underline">
                                {offer.transfer_requests.client_email}
                              </a>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-blue-700 mt-3 italic">
                          Contact your client to confirm pickup details
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4">
                        <h5 className="font-semibold text-green-900 mb-3 flex items-center">
                          <Euro className="w-5 h-5 mr-2" />
                          Payment Breakdown
                        </h5>
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">Client pays online to GetTransferOffer:</span>
                            <span className="font-semibold text-blue-700">€{(offer.price * 0.2).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">You collect from client (cash/card):</span>
                            <span className="font-semibold text-gray-900">€{(offer.price * 0.8).toFixed(2)}</span>
                          </div>
                          <div className="pt-2 border-t-2 border-green-300">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-green-900">Your total earnings:</span>
                              <span className="text-xl font-bold text-green-700">€{(offer.price * 0.8).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 p-3 bg-white bg-opacity-80 rounded border border-green-200">
                          <p className="text-xs text-gray-700 leading-relaxed">
                            <span className="font-semibold text-green-900">Payment Instructions:</span> The client has already paid €{(offer.price * 0.2).toFixed(2)} (20%) online to GetTransferOffer as the platform fee. You need to collect the remaining €{(offer.price * 0.8).toFixed(2)} (80%) directly from the client using cash or card in your vehicle.
                          </p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                          <h5 className="font-semibold text-gray-900 mb-3">Transfer Details</h5>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center space-x-2">
                              <Users className="w-4 h-4 text-gray-600" />
                              <span className="text-gray-700">{offer.transfer_requests.passengers} passengers</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Luggage className="w-4 h-4 text-gray-600" />
                              <span className="text-gray-700">{offer.transfer_requests.luggage} luggage</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Car className="w-4 h-4 text-gray-600" />
                              <span className="text-gray-700 capitalize">{offer.transfer_requests.vehicle_type} requested</span>
                            </div>
                          </div>
                        </div>

                        {offer.vehicles && (
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <h5 className="font-semibold text-gray-900 mb-3">Your Vehicle</h5>
                            <div className="space-y-2 text-sm">
                              <div className="text-gray-900 font-medium">
                                {offer.vehicles.make} {offer.vehicles.model}
                              </div>
                              {offer.vehicles.year && (
                                <div className="text-gray-700">Year: {offer.vehicles.year}</div>
                              )}
                              <div className="text-gray-700 capitalize">Type: {offer.vehicles.vehicle_type}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {(offer.transfer_requests.child_seat || offer.transfer_requests.booster_seat) && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                          <div className="flex items-start space-x-2">
                            <Baby className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="font-semibold text-amber-900 mb-2">Special Requirements</div>
                              <div className="text-sm text-amber-800 space-y-1">
                                {offer.transfer_requests.child_seat && <div>• Child seat required</div>}
                                {offer.transfer_requests.booster_seat && <div>• Booster seat required</div>}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {offer.transfer_requests.flight_number && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center space-x-2">
                            <Plane className="w-5 h-5 text-gray-600" />
                            <div>
                              <span className="text-sm font-medium text-gray-900">Flight Number: </span>
                              <span className="text-sm text-gray-700">{offer.transfer_requests.flight_number}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {offer.transfer_requests.special_notes && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start space-x-2">
                            <MessageCircle className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="font-semibold text-gray-900 mb-2">Special Notes from Client</div>
                              <div className="text-sm text-gray-700">{offer.transfer_requests.special_notes}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pending Offers */}
      {pendingOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Pending Offers</h2>
            <p className="text-yellow-100">Waiting for client decision...</p>
          </div>

          <div className="p-8 space-y-4">
            {pendingOffers.map((offer) => (
              <div key={offer.id} className="border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(offer.status)}
                    <span className={`font-semibold ${getStatusText(offer.status).color}`}>
                      {getStatusText(offer.status).text}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      €{offer.price}
                    </div>
                    <div className="text-sm text-gray-600">Your offer</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-900">From: {offer.transfer_requests.pickup_location}</div>
                      <div className="text-gray-700">To: {offer.transfer_requests.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_time}</span>
                    </div>
                  </div>

                  {(offer.transfer_requests.child_seat || offer.transfer_requests.booster_seat) && (
                    <div className="flex items-start space-x-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <Baby className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-amber-900 text-sm mb-1">Special Requirements:</div>
                        <div className="text-sm text-amber-800 space-y-1">
                          {offer.transfer_requests.child_seat && <div>• Child seat required</div>}
                          {offer.transfer_requests.booster_seat && <div>• Booster seat required</div>}
                        </div>
                      </div>
                    </div>
                  )}

                  {offer.transfer_requests.flight_number && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Plane className="w-4 h-4" />
                      <span>Flight: {offer.transfer_requests.flight_number}</span>
                    </div>
                  )}

                  {offer.transfer_requests.special_notes && (
                    <div className="flex items-start space-x-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                      <MessageCircle className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-gray-700 mb-1">Special Notes:</div>
                        <div className="text-gray-600">{offer.transfer_requests.special_notes}</div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => deleteOffer(offer.id)}
                    className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Offer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected Offers */}
      {rejectedOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-gray-600 to-gray-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Rejected Offers</h2>
            <p className="text-gray-100">These offers were not selected</p>
          </div>

          <div className="p-8 space-y-4">
            {rejectedOffers.map((offer) => (
              <div key={offer.id} className="border border-gray-200 bg-gray-50 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(offer.status)}
                    <span className={`font-medium ${getStatusText(offer.status).color}`}>
                      {getStatusText(offer.status).text}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-600">
                      €{offer.price}
                    </div>
                    <div className="text-sm text-gray-500">Your offer</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-700">From: {offer.transfer_requests.pickup_location}</div>
                      <div className="text-gray-600">To: {offer.transfer_requests.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_time}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOffers;