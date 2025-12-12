import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Eye, ChevronLeft, ChevronRight, AlertCircle, Mail, Briefcase, Calendar } from 'lucide-react';
import { API_BASE_URL } from '../../utils/apiConfig';
import Sidebar from '../../components/Layout/Sidebar';

interface Contact {
  _id: string;
  fullName?: string;
  name?: string;
  company?: string;
  email: string;
  date?: string;
  preferredDate?: string;
  serviceInterestedIn?: string;
  service?: string;
  serviceType?: string;
  projectDetail?: string;
  projectDetails?: string;
  message?: string;
  phone?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Helper to get the correct field value from either old or new schema
const getContactField = (contact: Contact, fieldName: 'date' | 'service' | 'projectDetail' | 'name') => {
  switch (fieldName) {
    case 'name':
      return contact.fullName || contact.name || contact.company || '';
    case 'date':
      return contact.preferredDate || contact.date || contact.createdAt || '';
    case 'service':
      return contact.serviceInterestedIn || contact.service || contact.serviceType || '';
    case 'projectDetail':
      return contact.projectDetail || contact.projectDetails || contact.message || '';
    default:
      return '';
  }
};

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterService, setFilterService] = useState('All Services');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalContacts, setTotalContacts] = useState(0);
  const [services, setServices] = useState<string[]>(['All Services']);
  const [showEmailSuccessModal, setShowEmailSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch contacts from database
  useEffect(() => {
    const fetchContacts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/contacts`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && Array.isArray(data.contacts)) {
            setContacts(data.contacts);
            setTotalContacts(data.contacts.length);

            // Extract unique services
            const uniqueServiceSet = new Set<string>();
            data.contacts.forEach((c: Contact) => {
              const service = getContactField(c, 'service');
              if (typeof service === 'string' && service) {
                uniqueServiceSet.add(service);
              }
            });
            const uniqueServices = Array.from(uniqueServiceSet);
            setServices(['All Services', ...uniqueServices]);
          }
        }
      } catch (err) {
        console.error('Error fetching contacts:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContacts();
  }, []);

  // Apply filters when search or filter changes
  useEffect(() => {
    applyFilters(contacts, searchQuery, filterService);
  }, [contacts, searchQuery, filterService]);

  const applyFilters = (data: Contact[], search: string, service: string) => {
    let filtered = data;

    // Filter by service
    if (service !== 'All Services') {
      filtered = filtered.filter(contact => {
        const contactService = getContactField(contact, 'service');
        return contactService === service;
      });
    }

    // Filter by search query
    if (search.trim()) {
      filtered = filtered.filter(contact =>
        getContactField(contact, 'name').toLowerCase().includes(search.toLowerCase()) ||
        contact.email.toLowerCase().includes(search.toLowerCase()) ||
        contact.phone?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredContacts(filtered);
    setCurrentPage(1);
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setContacts(contacts.filter(c => c._id !== id));
        alert('Contact deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
      alert('Failed to delete contact');
    }
  };

  const handleReplyClick = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDetailModalOpen(false);
    setIsReplyModalOpen(true);
  };

  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedContact) {
      alert('Please write a message');
      return;
    }

    setIsSendingReply(true);
    try {
      // Send reply to backend API
      const response = await fetch(`${API_BASE_URL}/api/contacts/${selectedContact._id}/send-reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: replyMessage
        })
      });

      const result = await response.json();

      if (result.success) {
        setSuccessMessage(`Email successfully sent to ${selectedContact.email}!`);
        setShowEmailSuccessModal(true);
        setReplyMessage('');
        setIsReplyModalOpen(false);
        setSelectedContact(null);
      } else {
        alert(`Failed to send email: ${result.message}`);
      }
    } catch (err) {
      console.error('Error sending reply:', err);
      alert('Failed to send email. Please check your connection and try again.');
    } finally {
      setIsSendingReply(false);
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedContacts = filteredContacts.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date';
    
    try {
      // Handle ISO date format (YYYY-MM-DDTHH:MM:SS or YYYY-MM-DD)
      let date: Date;
      
      if (typeof dateString === 'string') {
        // If it looks like an ISO date, parse it directly
        if (dateString.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(dateString)) {
          date = new Date(dateString);
        } else if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(dateString)) {
          // Handle MM/DD/YYYY or M/D/YYYY format
          const parts = dateString.split('/');
          date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
        } else {
          // Try parsing as-is
          date = new Date(dateString);
        }
      } else {
        date = new Date(dateString);
      }
      
      // Validate the date is valid
      if (isNaN(date.getTime())) {
        return dateString || 'Invalid Date';
      }
      
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (err) {
      console.warn('Date formatting error for:', dateString, err);
      return dateString || 'Invalid Date';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="contacts" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Contacts</h1>
            <p className="text-gray-600">Manage and view all incoming contact inquiries</p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
          >
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <p className="text-xs text-gray-600 font-semibold mb-2">Total Contacts</p>
              <p className="text-3xl font-bold text-gray-900">{totalContacts}</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <p className="text-xs text-gray-600 font-semibold mb-2">This Month</p>
              <p className="text-3xl font-bold text-[#FA5426]">
                {contacts.filter(c => {
                  try {
                    let contactDate: Date;
                    if (c.date.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(c.date)) {
                      contactDate = new Date(c.date);
                    } else if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(c.date)) {
                      const parts = c.date.split('/');
                      contactDate = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
                    } else {
                      contactDate = new Date(c.date);
                    }
                    
                    if (isNaN(contactDate.getTime())) return false;
                    
                    const now = new Date();
                    return contactDate.getMonth() === now.getMonth() && 
                           contactDate.getFullYear() === now.getFullYear();
                  } catch {
                    return false;
                  }
                }).length}
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <p className="text-xs text-gray-600 font-semibold mb-2">Unique Services</p>
              <p className="text-3xl font-bold text-blue-600">{services.length - 1}</p>
            </div>
          </motion.div>

          {/* Search and Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white rounded-lg border border-gray-200 p-6 mb-6 shadow-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all"
                />
              </div>

              {/* Service Filter */}
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all text-gray-700"
              >
                {services.map(service => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>
          </motion.div>

          {/* Contacts Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin h-8 w-8 border-4 border-[#FA5426] border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading contacts...</p>
                </div>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96">
                <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
                <p className="text-gray-600 text-lg">No contacts found</p>
                <p className="text-gray-500 text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Service Interested In
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paginatedContacts.map((contact, index) => (
                        <motion.tr
                          key={contact._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                            {getContactField(contact, 'name')}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {contact.email}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {formatDate(getContactField(contact, 'date'))}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                              {getContactField(contact, 'service')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <motion.button
                                onClick={() => {
                                  setSelectedContact(contact);
                                  setIsDetailModalOpen(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                onClick={() => handleReplyClick(contact)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                title="Reply to Contact"
                              >
                                <Mail className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                onClick={() => handleDeleteContact(contact._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredContacts.length)} of {filteredContacts.length}
                    </p>
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </motion.button>
                      <div className="flex items-center gap-2">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <motion.button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                              currentPage === page
                                ? 'bg-[#FA5426] text-white'
                                : 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                            }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            {page}
                          </motion.button>
                        ))}
                      </div>
                      <motion.button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200 px-8 py-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Contact Details</h2>
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setSelectedContact(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Full Name */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Full Name</label>
                  <p className="text-gray-900 font-medium mt-2">{getContactField(selectedContact, 'name')}</p>
                </div>

                {/* Email */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </label>
                  <p className="text-gray-900 font-medium mt-2">{selectedContact.email}</p>
                </div>

                {/* Date */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date
                  </label>
                  <p className="text-gray-900 font-medium mt-2">{formatDate(getContactField(selectedContact, 'date'))}</p>
                </div>

                {/* Service Interested In */}
                <div className="md:col-span-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Service Interested In
                  </label>
                  <p className="text-gray-900 font-medium mt-2">
                    <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {getContactField(selectedContact, 'service')}
                    </span>
                  </p>
                </div>

                {/* Project Detail */}
                <div className="md:col-span-2">
                  <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Project Detail</label>
                  <div className="bg-gray-50 rounded-lg p-4 mt-2 border border-gray-200">
                    <p className="text-gray-900 whitespace-pre-wrap">{getContactField(selectedContact, 'projectDetail') || 'No details provided'}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex gap-3 pt-6 border-t border-gray-200">
                <motion.button
                  onClick={() => handleReplyClick(selectedContact)}
                  className="flex-1 px-4 py-3 bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Mail className="w-4 h-4" />
                  Send Email
                </motion.button>
                <motion.button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    setSelectedContact(null);
                  }}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Close
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Reply Modal */}
      {isReplyModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col"
          >
            <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-gray-200 px-8 py-6 flex items-center justify-between flex-shrink-0">
              <h2 className="text-2xl font-bold text-gray-900">Reply to {selectedContact.fullName}</h2>
              <button
                onClick={() => {
                  setIsReplyModalOpen(false);
                  setReplyMessage('');
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-8 overflow-y-auto flex-1">
              {/* Contact Info Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 font-semibold uppercase">To</p>
                    <p className="text-gray-900 font-medium mt-1">{selectedContact.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-semibold uppercase">Subject</p>
                    <p className="text-gray-900 font-medium mt-1">Re: {getContactField(selectedContact, 'service')}</p>
                  </div>
                </div>
              </div>

              {/* Message Textarea */}
              <div className="mb-6">
                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider block mb-2">
                  Your Message
                </label>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Write your reply message here..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-all resize-none"
                  rows={8}
                />
                <p className="text-xs text-gray-500 mt-2">
                  {replyMessage.length} characters
                </p>
              </div>

              {/* Original Message Preview */}
              <div className="mb-6">
                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider block mb-2">
                  Original Message
                </label>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-2">
                    <strong>From:</strong> {getContactField(selectedContact, 'name')}
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    <strong>Date:</strong> {formatDate(getContactField(selectedContact, 'date'))}
                  </p>
                  <p className="text-gray-700 text-sm whitespace-pre-wrap">
                    {getContactField(selectedContact, 'projectDetail')}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons - Fixed Footer */}
            <div className="flex gap-3 p-8 border-t border-gray-200 bg-white flex-shrink-0">
              <motion.button
                onClick={handleSendReply}
                disabled={isSendingReply || !replyMessage.trim()}
                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Mail className="w-4 h-4" />
                {isSendingReply ? 'Sending...' : 'Send Reply'}
              </motion.button>
              <motion.button
                onClick={() => {
                  setIsReplyModalOpen(false);
                  setReplyMessage('');
                }}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Email Success Modal */}
      {showEmailSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowEmailSuccessModal(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 60 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
              duration: 0.4
            }}
            className="relative z-10 w-full max-w-md mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-green-50 via-white to-green-50 rounded-2xl shadow-2xl overflow-hidden border border-green-200">
              {/* Header Background */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-green-400 rounded-full opacity-10 -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-green-600 rounded-full opacity-10 -ml-16 -mb-16"></div>
              </div>

              {/* Content */}
              <div className="px-8 py-10 text-center relative">
                {/* Animated Checkmark */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    delay: 0.2,
                    type: 'spring',
                    stiffness: 200,
                    damping: 15
                  }}
                  className="mx-auto mb-6 relative"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                    <motion.div
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <motion.path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ delay: 0.4, duration: 0.6 }}
                        />
                      </svg>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="text-2xl font-bold text-gray-900 mb-2"
                >
                  Email Sent Successfully!
                </motion.h2>

                {/* Message */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className="text-gray-600 text-sm mb-6 leading-relaxed"
                >
                  {successMessage}
                </motion.p>

                {/* Icon */}
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                  className="flex justify-center gap-2 mb-6"
                >
                  <Mail className="w-5 h-5 text-green-500" />
                  <span className="text-sm text-gray-600">Reply email delivered</span>
                </motion.div>
              </div>

              {/* Footer Button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.3 }}
                onClick={() => setShowEmailSuccessModal(false)}
                whileHover={{ backgroundColor: '#059669' }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-4 transition-all duration-200 shadow-md"
              >
                GOT IT
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
