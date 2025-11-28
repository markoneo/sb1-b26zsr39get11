import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MapPin, Calendar, Users, Car, Clock, Star, CheckCircle, AlertCircle, Phone, Mail, XCircle, Droplets, Wifi, MessageSquare, Battery, Heart, UserCheck, ChevronDown, ChevronUp, Baby, Plane, Package } from 'lucide-react';

interface TransferRequest {
  id: string;
  client_id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  passengers: number;
  luggage: number;
  vehicle_type: string;
  status: string;
  created_at: string;
  accepted_offer_id?: string | null;
  child_seat?: boolean;
  booster_seat?: boolean;
  flight_number?: string | null;
  special_notes?: string | null;
}

interface Offer {
  id: string;
  request_id: string;
  driver_id: string;
  price: number;
  status: string;
  created_at: string;
  vehicle_id?: string | null;
  profiles: {
    full_name: string;
    phone?: string | null;
    id: string;
  };
  vehicles?: {
    make: string;
    model: string;
    year: number | null;
    image_url: string | null;
    vehicle_type: string;
    extra_water?: boolean;
    extra_wifi?: boolean;
    extra_english_speaking?: boolean;
    extra_phone_charger?: boolean;
    extra_pet_friendly?: boolean;
    extra_meet_greet?: boolean;
  } | null;
}

const RequestsList: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<TransferRequest | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [offersLoading, setOffersLoading] = useState(false);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchRequests();

      const subscription = supabase
        .channel('client-realtime-updates')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'offers'
          },
          (payload) => {
            console.log('Offer change detected in client view:', payload);
            fetchRequests();
            if (selectedRequest) {
              fetchOffers(selectedRequest.id);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'transfer_requests',
            filter: `client_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Transfer request updated:', payload);
            fetchRequests();
            if (selectedRequest && payload.new.id === selectedRequest.id) {
              setSelectedRequest(payload.new as TransferRequest);
              fetchOffers(selectedRequest.id);
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user, selectedRequest]);

  const fetchRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('transfer_requests')
        .select('*')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOffers = async (requestId: string) => {
    setOffersLoading(true);
    console.log('Fetching offers for request:', requestId);

    try {
      const { data: offersData, error: offersError } = await supabase
        .from('offers')
        .select(`
          *,
          vehicles (
            make,
            model,
            year,
            image_url,
            vehicle_type,
            extra_water,
            extra_wifi,
            extra_english_speaking,
            extra_phone_charger,
            extra_pet_friendly,
            extra_meet_greet
          )
        `)
        .eq('request_id', requestId)
        .order('created_at', { ascending: false });

      if (offersError) {
        console.error('Error fetching offers:', offersError);
        throw offersError;
      }

      console.log('Raw offers data:', offersData);

      if (!offersData || offersData.length === 0) {
        setOffers([]);
        return;
      }

      const driverIds = offersData.map(offer => offer.driver_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, phone')
        .in('id', driverIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        setOffers(offersData.map(offer => ({ ...offer, profiles: { full_name: 'Unknown Driver', id: offer.driver_id } })));
        return;
      }

      console.log('Profiles data:', profilesData);

      const profilesMap = new Map(profilesData?.map(p => [p.id, p]) || []);

      const enrichedOffers = offersData.map(offer => ({
        ...offer,
        profiles: profilesMap.get(offer.driver_id) || { full_name: 'Unknown Driver', id: offer.driver_id }
      }));

      console.log('Enriched offers:', enrichedOffers);
      setOffers(enrichedOffers);
    } catch (error: any) {
      console.error('Error in fetchOffers:', error);
      alert(`Failed to load offers: ${error.message || 'Unknown error'}`);
      setOffers([]);
    } finally {
      setOffersLoading(false);
    }
  };

  const cancelRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to cancel this request?')) return;

    try {
      const { error } = await supabase
        .from('transfer_requests')
        .update({ status: 'cancelled' })
        .eq('id', requestId);

      if (error) throw error;

      await fetchRequests();
      if (selectedRequest?.id === requestId) {
        setSelectedRequest(null);
        setOffers([]);
      }
    } catch (error: any) {
      console.error('Error cancelling request:', error);
      alert(error.message || 'Failed to cancel request');
    }
  };

  const selectOffer = async (offerId: string) => {
    if (!selectedRequest) return;

    try {
      const { error: updateOfferError } = await supabase
        .from('offers')
        .update({ status: 'accepted' })
        .eq('id', offerId);

      if (updateOfferError) throw updateOfferError;

      const { error: rejectOffersError } = await supabase
        .from('offers')
        .update({ status: 'rejected' })
        .eq('request_id', selectedRequest.id)
        .neq('id', offerId);

      if (rejectOffersError) throw rejectOffersError;

      const { error: updateRequestError } = await supabase
        .from('transfer_requests')
        .update({
          status: 'active',
          accepted_offer_id: offerId
        })
        .eq('id', selectedRequest.id);

      if (updateRequestError) throw updateRequestError;

      await fetchRequests();
      await fetchOffers(selectedRequest.id);
    } catch (error) {
      console.error('Error selecting offer:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const vehicleTypeLabels: Record<string, string> = {
    standard: 'Standard (3 people, 4 luggage)',
    executive: 'Executive (3 people, 3 luggage)',
    van: 'Van (7 people, 8 luggage)',
    premium: 'Premium (2 people, 2 luggage)'
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading your requests...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Transfer Requests</h3>
          <p className="text-gray-600">
            You haven't submitted any transfer requests yet. Click "New Request" to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Transfer Requests</h3>
        {requests.map((request) => {
          const isExpanded = expandedRequestId === request.id;
          const hasExtras = request.child_seat || request.booster_seat || request.flight_number || request.special_notes;

          return (
            <div
              key={request.id}
              className={`bg-white rounded-lg shadow-sm border transition-all duration-200 ${
                selectedRequest?.id === request.id ? 'border-green-500 ring-2 ring-green-200' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div
                className="p-6 cursor-pointer"
                onClick={() => {
                  setSelectedRequest(request);
                  fetchOffers(request.id);
                }}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(request.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{request.pickup_location}</div>
                      <div className="text-gray-600">→ {request.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{request.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{request.pickup_time}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{request.passengers}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 text-sm text-gray-600">
                    <Car className="w-4 h-4" />
                    <span>{vehicleTypeLabels[request.vehicle_type] || request.vehicle_type}</span>
                  </div>
                </div>

                {/* Expandable Details Section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                    {request.luggage > 0 && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Package className="w-4 h-4" />
                        <span>{request.luggage} luggage bags</span>
                      </div>
                    )}

                    {(request.child_seat || request.booster_seat) && (
                      <div className="flex items-start space-x-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                        <Baby className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <div className="font-medium text-amber-900 mb-1">Special Requirements:</div>
                          <div className="text-amber-800 space-y-1">
                            {request.child_seat && <div>• Child seat required</div>}
                            {request.booster_seat && <div>• Booster seat required</div>}
                          </div>
                        </div>
                      </div>
                    )}

                    {request.flight_number && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <Plane className="w-4 h-4 text-blue-600" />
                        <div>
                          <span className="font-medium text-blue-900">Flight:</span>
                          <span className="ml-2 text-blue-800">{request.flight_number}</span>
                        </div>
                      </div>
                    )}

                    {request.special_notes && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-start space-x-2 text-sm">
                          <MessageSquare className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="font-medium text-gray-700 mb-1">Special Notes:</div>
                            <div className="text-gray-600">{request.special_notes}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="px-6 pb-4 flex items-center justify-between border-t border-gray-100 pt-3">
                {hasExtras && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedRequestId(isExpanded ? null : request.id);
                    }}
                    className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Hide Details</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Show Details</span>
                      </>
                    )}
                  </button>
                )}

                {request.status === 'pending' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelRequest(request.id);
                    }}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 text-sm font-medium ml-auto"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Request</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-xl">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedRequest ? 'Driver Offers' : 'Select a Request'}
          </h3>
          {selectedRequest && (
            <p className="text-sm text-gray-600 mt-1">
              {selectedRequest.status === 'pending' ? 'Choose the best offer from available drivers' : 'Request status: ' + selectedRequest.status}
            </p>
          )}
        </div>

        <div className="p-6">
          {!selectedRequest ? (
            <div className="text-center text-gray-500">
              <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>Click on a transfer request to view offers</p>
            </div>
          ) : offersLoading ? (
            <div className="text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-gray-600 mt-2 text-sm">Loading offers...</p>
            </div>
          ) : offers.length === 0 ? (
            <div className="text-center text-gray-500">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="mb-2">No offers yet</p>
              <p className="text-sm">Drivers will start submitting offers soon</p>
            </div>
          ) : (
            <div className="space-y-4">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`border rounded-lg overflow-hidden ${
                    offer.status === 'accepted'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200'
                  }`}
                >
                  {/* Vehicle Image - Prominent at Top */}
                  {offer.vehicles?.image_url ? (
                    <div className="w-full h-48 bg-gray-100">
                      <img
                        src={offer.vehicles.image_url}
                        alt={`${offer.vehicles.make} ${offer.vehicles.model}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <Car className="w-16 h-16 text-gray-400" />
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-lg">{offer.profiles?.full_name || 'Driver'}</h4>
                        {offer.vehicles ? (
                          <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                            <Car className="w-4 h-4" />
                            <span>
                              {offer.vehicles.make} {offer.vehicles.model}
                              {offer.vehicles.year && ` (${offer.vehicles.year})`}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                            <Car className="w-4 h-4" />
                            <span>Vehicle details will be provided</span>
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          €{offer.price}
                        </div>
                        {offer.status === 'accepted' && (
                          <div className="flex items-center text-green-600 text-sm mt-1">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Accepted
                          </div>
                        )}
                      </div>
                    </div>

                    {offer.vehicles && (offer.vehicles.extra_water || offer.vehicles.extra_wifi || offer.vehicles.extra_english_speaking || offer.vehicles.extra_phone_charger || offer.vehicles.extra_pet_friendly || offer.vehicles.extra_meet_greet) && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                        <div className="text-xs font-semibold text-green-900 mb-2">Extras Included:</div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-green-800">
                          {offer.vehicles.extra_water && (
                            <div className="flex items-center space-x-1">
                              <Droplets className="w-3 h-3" />
                              <span>Bottle of Water</span>
                            </div>
                          )}
                          {offer.vehicles.extra_wifi && (
                            <div className="flex items-center space-x-1">
                              <Wifi className="w-3 h-3" />
                              <span>WiFi</span>
                            </div>
                          )}
                          {offer.vehicles.extra_english_speaking && (
                            <div className="flex items-center space-x-1">
                              <MessageSquare className="w-3 h-3" />
                              <span>English Speaking Driver</span>
                            </div>
                          )}
                          {offer.vehicles.extra_phone_charger && (
                            <div className="flex items-center space-x-1">
                              <Battery className="w-3 h-3" />
                              <span>Phone Charger</span>
                            </div>
                          )}
                          {offer.vehicles.extra_pet_friendly && (
                            <div className="flex items-center space-x-1">
                              <Heart className="w-3 h-3" />
                              <span>Pet Friendly</span>
                            </div>
                          )}
                          {offer.vehicles.extra_meet_greet && (
                            <div className="flex items-center space-x-1">
                              <UserCheck className="w-3 h-3" />
                              <span>Airport Meet and Greet</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {offer.status === 'accepted' && selectedRequest.accepted_offer_id === offer.id && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-3">
                        <h5 className="font-semibold text-blue-900 mb-2 flex items-center">
                          <Phone className="w-4 h-4 mr-2" />
                          Driver Contact Information
                        </h5>
                        {offer.profiles?.phone && (
                          <div className="flex items-center text-sm text-blue-800 mb-1">
                            <Phone className="w-3 h-3 mr-2" />
                            <a href={`tel:${offer.profiles.phone}`} className="hover:underline">
                              {offer.profiles.phone}
                            </a>
                          </div>
                        )}
                        <p className="text-xs text-blue-700 mt-2">
                          Contact your driver to coordinate pickup details
                        </p>
                      </div>
                    )}

                    {selectedRequest.status === 'pending' && offer.status === 'pending' && (
                      <button
                        onClick={() => selectOffer(offer.id)}
                        className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors duration-200"
                      >
                        Accept This Offer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestsList;
