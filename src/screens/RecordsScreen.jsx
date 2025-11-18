// src/screens/RecordsScreen.js - COMPLETE WITH LOCAL STORAGE
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Image,
  Platform,
  PermissionsAndroid
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import { recordService } from '../services/recordService';
import { localStorageService } from '../services/localStorageService';
import Loader from '../components/Loader';

const RecordsScreen = () => {
  const { token, user } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [localRecords, setLocalRecords] = useState([]);
  const [serverRecords, setServerRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    hasNext: false,
    hasPrev: false
  });

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'other',
    fileName: '',
    fileData: ''
  });

  const categories = [
    { id: 'all', name: 'All Records', icon: 'folder' },
    { id: 'lab_report', name: 'Lab Reports', icon: 'test-tube' },
    { id: 'prescription', name: 'Prescriptions', icon: 'prescription' },
    { id: 'scan', name: 'Scans', icon: 'image' },
    { id: 'xray', name: 'X-Rays', icon: 'radiology-box' },
    { id: 'medical_history', name: 'Medical History', icon: 'history' },
    { id: 'other', name: 'Other', icon: 'file-document' }
  ];

  // Combine local and server records
  const allRecords = [...localRecords, ...serverRecords];

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  // Load local records
  const loadLocalRecords = async () => {
    try {
      const records = await localStorageService.getRecords();
      setLocalRecords(records);
    } catch (error) {
      console.log('❌ Failed to load local records:', error);
    }
  };

  // Load server records
  const fetchRecords = async (page = 1, isRefreshing = false) => {
    if (!token) {
      return;
    }

    try {
      if (!isRefreshing) {
        setIsLoading(true);
      }

      const response = await recordService.getRecords(
        token, 
        page, 
        10, 
        selectedCategory === 'all' ? null : selectedCategory
      );

      if (response.success) {
        const recordsData = response.data?.records || 
                           response.records || 
                           response.data || 
                           [];
        
        setServerRecords(recordsData);

        const paginationData = response.data?.pagination || response.pagination;
        if (paginationData) {
          setPagination({
            currentPage: paginationData.currentPage || page,
            totalPages: paginationData.totalPages || 1,
            totalRecords: paginationData.totalRecords || recordsData.length,
            hasNext: paginationData.hasNext || false,
            hasPrev: paginationData.hasPrev || page > 1
          });
        }
      } else {
        safeToast('error', response.message || 'Failed to load server records');
        setServerRecords([]);
      }
    } catch (error) {
      console.log('🔴 Server records fetch error:', error);
      setServerRecords([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Load both local and server records on component mount
  useEffect(() => {
    loadLocalRecords();
    fetchRecords(1);
  }, [selectedCategory, token]);

  const onRefresh = () => {
    setRefreshing(true);
    loadLocalRecords();
    fetchRecords(1, true);
  };

  const loadMore = () => {
    if (pagination.hasNext && !isLoading) {
      fetchRecords(pagination.currentPage + 1);
    }
  };

  // Enhanced Permission Request Function
  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        // For Android 13+ (API 33+)
        if (Platform.Version >= 33) {
          const permissions = [
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          ];

          const granted = await PermissionsAndroid.requestMultiple(permissions);
          
          const hasCamera = granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED;
          const hasMedia = granted['android.permission.READ_MEDIA_IMAGES'] === PermissionsAndroid.RESULTS.GRANTED;
          
          return hasCamera && hasMedia;
        } else {
          // For Android < 13
          const permissions = [
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          ];

          const granted = await PermissionsAndroid.requestMultiple(permissions);
          
          const hasCamera = granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED;
          const hasStorage = granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED;
          
          return hasCamera && hasStorage;
        }
      } catch (err) {
        console.warn('🔴 Permission request error:', err);
        safeToast('error', 'Failed to request permissions');
        return false;
      }
    }
    return true;
  };

  // Image Picker Functions
  const handleTakePhoto = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        safeToast('error', 'Camera permission is required to take photos');
        return;
      }

      const options = {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.8,
        saveToPhotos: true,
      };

      launchCamera(options, (response) => {
        if (response.didCancel) {
          console.log('User cancelled camera');
        } else if (response.errorCode) {
          safeToast('error', `Camera Error: ${response.errorMessage}`);
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          handleFileSelected(asset);
          safeToast('success', 'Photo captured successfully');
        }
      });
    } catch (error) {
      console.log('🔴 Camera launch error:', error);
      safeToast('error', 'Failed to open camera');
    }
  };

  const handleChooseFromLibrary = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        safeToast('error', 'Storage permission is required to select files');
        return;
      }

      const options = {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.8,
        selectionLimit: 1,
      };

      launchImageLibrary(options, (response) => {
        if (response.didCancel) {
          console.log('User cancelled file picker');
        } else if (response.errorCode) {
          safeToast('error', `File Selection Error: ${response.errorMessage}`);
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          handleFileSelected(asset);
          safeToast('success', 'File selected successfully');
        }
      });
    } catch (error) {
      console.log('🔴 File picker error:', error);
      safeToast('error', 'Failed to open file picker');
    }
  };

  const handleFileSelected = (asset) => {
    if (!asset.base64) {
      safeToast('error', 'Failed to process file. Please try another file.');
      return;
    }

    // Check file size (max 10MB)
    const fileSize = asset.fileSize || (asset.base64.length * 0.75);
    if (fileSize > 10 * 1024 * 1024) {
      safeToast('error', 'File size must be less than 10MB');
      return;
    }

    const fileExtension = getFileExtension(asset.type);
    const fileName = asset.fileName || `record_${Date.now()}${fileExtension}`;
    
    setSelectedFile({
      uri: asset.uri,
      fileName: fileName,
      type: asset.type,
      base64: asset.base64,
      fileSize: fileSize,
      isImage: asset.type?.startsWith('image/')
    });

    setUploadForm(prev => ({
      ...prev,
      fileName: fileName,
      fileData: `data:${asset.type};base64,${asset.base64}`
    }));

    safeToast('success', 'File selected successfully');
  };

  const getFileExtension = (mimeType) => {
    const extensions = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'text/plain': '.txt',
    };
    return extensions[mimeType] || '.bin';
  };

  const getFileType = (fileData) => {
    if (!fileData) return 'other';
    
    if (fileData.startsWith('data:image/')) return 'image';
    if (fileData.startsWith('data:application/pdf')) return 'pdf';
    if (fileData.includes('word') || fileData.includes('document')) return 'document';
    
    return 'other';
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setUploadForm(prev => ({
      ...prev,
      fileName: '',
      fileData: ''
    }));
  };

  // UPLOAD TO LOCAL STORAGE
  const handleUploadRecord = async () => {
    if (!uploadForm.title.trim()) {
      safeToast('error', 'Please enter a title for the record');
      return;
    }

    if (!uploadForm.fileData) {
      safeToast('error', 'Please select a file to upload');
      return;
    }

    setUploading(true);

    try {
      console.log('💾 Saving record locally...');
      
      const recordData = {
        title: uploadForm.title.trim(),
        description: uploadForm.description.trim(),
        category: uploadForm.category,
        fileName: uploadForm.fileName,
        fileType: getFileType(uploadForm.fileData),
        fileSize: uploadForm.fileData.length,
        fileData: uploadForm.fileData, // Store base64 locally
        fileUrl: null,
        isLocal: true
      };

      // Save to local storage
      const savedRecord = await localStorageService.saveRecord(recordData);
      
      console.log('✅ Record saved locally:', savedRecord.id);
      safeToast('success', 'Record saved successfully!');
      
      setUploadModalVisible(false);
      resetUploadForm();
      loadLocalRecords(); // Refresh local records
      
    } catch (error) {
      console.log('🔴 Local save error:', error);
      safeToast('error', 'Failed to save record locally');
    } finally {
      setUploading(false);
    }
  };

  const resetUploadForm = () => {
    setUploadForm({
      title: '',
      description: '',
      category: 'other',
      fileName: '',
      fileData: ''
    });
    setSelectedFile(null);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    
    if (bytes < 1024) {
      return bytes + ' B';
    } else if (bytes < 1048576) {
      return (bytes / 1024).toFixed(2) + ' KB';
    } else {
      return (bytes / 1048576).toFixed(2) + ' MB';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getCategoryIcon = (category) => {
    const categoryMap = {
      'lab_report': 'test-tube',
      'prescription': 'prescription',
      'scan': 'image',
      'xray': 'radiology-box',
      'medical_history': 'history',
      'other': 'file-document'
    };
    return categoryMap[category] || 'file-document';
  };

  const getCategoryColor = (category) => {
    const colorMap = {
      'lab_report': '#10B981',
      'prescription': '#3B82F6',
      'scan': '#8B5CF6',
      'xray': '#F59E0B',
      'medical_history': '#EF4444',
      'other': '#64748B'
    };
    return colorMap[category] || '#64748B';
  };

  const handleDeleteRecord = (record) => {
    Alert.alert(
      'Delete Record',
      `Are you sure you want to delete "${record.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDeleteRecord(record),
        },
      ]
    );
  };

  const confirmDeleteRecord = async (record) => {
    if (record.isLocal) {
      // Delete from local storage
      const success = await localStorageService.deleteRecord(record.id);
      if (success) {
        safeToast('success', 'Record deleted successfully');
        loadLocalRecords();
      } else {
        safeToast('error', 'Failed to delete record');
      }
    } else {
      // Delete from server
      if (!token) {
        safeToast('error', 'Authentication required');
        return;
      }

      try {
        setIsLoading(true);
        const response = await recordService.deleteRecord(token, record._id || record.id);

        if (response.success) {
          safeToast('success', 'Record deleted successfully');
          fetchRecords(1);
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.log('🔴 Record delete error:', error);
        
        let errorMessage = 'Failed to delete record';
        if (error.response?.status === 404) {
          errorMessage = 'Record not found';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }
        
        safeToast('error', errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleDownloadRecord = async (record) => {
    if (record.isLocal) {
      // For local records, show options
      if (record.fileType === 'image') {
        Alert.alert(
          'Local File',
          'This file is stored locally on your device.',
          [
            { text: 'OK', style: 'default' },
            { 
              text: 'View Image', 
              onPress: () => viewLocalImage(record.fileData) 
            }
          ]
        );
      } else {
        safeToast('info', 'File is stored locally on your device');
      }
    } else {
      // Server record download
      if (!token) {
        safeToast('error', 'Authentication required');
        return;
      }

      try {
        setIsLoading(true);
        safeToast('info', 'Preparing download...');

        const response = await recordService.downloadRecord(token, record._id || record.id);
        
        console.log('✅ Record download response:', response);
        safeToast('success', 'Download prepared successfully');
        
      } catch (error) {
        console.log('🔴 Record download error:', error);
        
        let errorMessage = 'Failed to download record';
        if (error.response?.status === 404) {
          errorMessage = 'File not found';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }
        
        safeToast('error', errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const viewLocalImage = (base64Data) => {
    Alert.alert(
      'Image Preview',
      'Local image viewer would open here',
      [{ text: 'OK' }]
    );
  };

  const renderRecordItem = ({ item }) => (
    <TouchableOpacity 
      style={[
        styles.recordCard,
        item.isLocal && styles.localRecordCard
      ]}
      onPress={() => handleDownloadRecord(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.recordInfo}>
          <View 
            style={[
              styles.categoryIcon,
              { backgroundColor: getCategoryColor(item.category) }
            ]}
          >
            <Icon 
              name={getCategoryIcon(item.category)} 
              size={20} 
              color="#FFFFFF" 
            />
          </View>
          <View style={styles.recordDetails}>
            <Text style={styles.recordTitle}>{item.title}</Text>
            <Text style={styles.recordCategory}>
              {categories.find(cat => cat.id === item.category)?.name || 'Other'}
              {item.isLocal && ' • Local'}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleDeleteRecord(item)}
        >
          <Icon name="delete" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
      
      {item.description ? (
        <Text style={styles.recordDescription} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}
      
      <View style={styles.cardFooter}>
        <View style={styles.fileInfo}>
          <Icon name="file" size={16} color="#64748B" />
          <Text style={styles.fileName}>{item.fileName}</Text>
          {item.isLocal && (
            <Icon name="cellphone" size={14} color="#10B981" style={{ marginLeft: 4 }} />
          )}
        </View>
        <View style={styles.fileMeta}>
          <Text style={styles.fileSize}>
            {formatFileSize(item.fileSize)}
          </Text>
          <Text style={styles.uploadDate}>
            {formatDate(item.uploadDate)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategory === item.id && styles.categoryItemSelected
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Icon 
        name={item.icon} 
        size={20} 
        color={selectedCategory === item.id ? '#00A9E0' : '#64748B'} 
      />
      <Text style={[
        styles.categoryText,
        selectedCategory === item.id && styles.categoryTextSelected
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading && !refreshing && allRecords.length === 0) {
    return <Loader message="Loading your medical records..." />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Medical Records</Text>
        <Text style={styles.subtitle}>
          {allRecords.length > 0 
            ? `${allRecords.length} records (${localRecords.length} local)` 
            : 'Manage your medical documents'
          }
        </Text>
      </View>

      {/* Categories Filter */}
      <View style={styles.categoriesContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Records List */}
      {allRecords.length > 0 ? (
        <FlatList
          data={allRecords}
          renderItem={renderRecordItem}
          keyExtractor={item => item.id || item._id || Math.random().toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#00A9E0']}
              tintColor={'#00A9E0'}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            pagination.hasNext ? (
              <View style={styles.loadingMore}>
                <Text style={styles.loadingMoreText}>Loading more records...</Text>
              </View>
            ) : null
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Icon name="folder-open" size={64} color="#CBD5E1" />
          <Text style={styles.emptyText}>
            No medical records found
          </Text>
          <Text style={styles.emptySubtext}>
            {selectedCategory === 'all' 
              ? 'Upload your first medical record to get started'
              : `No ${categories.find(cat => cat.id === selectedCategory)?.name?.toLowerCase()} found`
            }
          </Text>
        </View>
      )}

      {/* Upload Modal */}
      <Modal
        visible={uploadModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => !uploading && setUploadModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Medical Record</Text>
              <TouchableOpacity 
                onPress={() => !uploading && setUploadModalVisible(false)}
                disabled={uploading}
              >
                <Icon name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* File Selection Section */}
              <View style={styles.fileSelectionSection}>
                <Text style={styles.sectionLabel}>Select File</Text>
                <View style={styles.fileSelectionButtons}>
                  <TouchableOpacity 
                    style={styles.fileSelectionButton}
                    onPress={handleTakePhoto}
                    disabled={uploading}
                  >
                    <Icon name="camera" size={24} color="#00A9E0" />
                    <Text style={styles.fileSelectionButtonText}>Take Photo</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.fileSelectionButton}
                    onPress={handleChooseFromLibrary}
                    disabled={uploading}
                  >
                    <Icon name="image" size={24} color="#00A9E0" />
                    <Text style={styles.fileSelectionButtonText}>Choose File</Text>
                  </TouchableOpacity>
                </View>

                {/* Selected File Preview */}
                {selectedFile && (
                  <View style={styles.selectedFileContainer}>
                    <View style={styles.selectedFileHeader}>
                      <Text style={styles.selectedFileTitle}>Selected File</Text>
                      <TouchableOpacity 
                        onPress={removeSelectedFile}
                        disabled={uploading}
                      >
                        <Icon name="close" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.filePreview}>
                      {selectedFile.isImage ? (
                        <Image 
                          source={{ uri: selectedFile.uri }}
                          style={styles.filePreviewImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.filePreviewIcon}>
                          <Icon name="file-document" size={40} color="#64748B" />
                        </View>
                      )}
                      
                      <View style={styles.fileInfo}>
                        <Text style={styles.fileName} numberOfLines={1}>
                          {selectedFile.fileName}
                        </Text>
                        <Text style={styles.fileSize}>
                          {formatFileSize(selectedFile.fileSize)}
                        </Text>
                        <Text style={styles.fileType}>
                          {selectedFile.type}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>

              {/* Form Inputs */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Record Title *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter record title"
                  value={uploadForm.title}
                  onChangeText={(text) => setUploadForm(prev => ({ ...prev, title: text }))}
                  editable={!uploading}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Description (Optional)</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter description"
                  value={uploadForm.description}
                  onChangeText={(text) => setUploadForm(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                  editable={!uploading}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryOptions}>
                  {categories.filter(cat => cat.id !== 'all').map(category => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryOption,
                        uploadForm.category === category.id && styles.categoryOptionSelected
                      ]}
                      onPress={() => setUploadForm(prev => ({ ...prev, category: category.id }))}
                      disabled={uploading}
                    >
                      <Icon 
                        name={category.icon} 
                        size={16} 
                        color={uploadForm.category === category.id ? '#FFFFFF' : '#64748B'} 
                      />
                      <Text style={[
                        styles.categoryOptionText,
                        uploadForm.category === category.id && styles.categoryOptionTextSelected
                      ]}>
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Upload Note */}
              <View style={styles.uploadNote}>
                <Icon name="information" size={16} color="#F59E0B" />
                <Text style={styles.uploadNoteText}>
                  Files will be stored locally on your device for privacy and offline access.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setUploadModalVisible(false)}
                disabled={uploading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton, 
                  styles.uploadButton,
                  (!uploadForm.title.trim() || !uploadForm.fileData) && styles.uploadButtonDisabled
                ]}
                onPress={handleUploadRecord}
                disabled={uploading || !uploadForm.title.trim() || !uploadForm.fileData}
              >
                {uploading ? (
                  <Text style={styles.uploadButtonText}>Saving...</Text>
                ) : (
                  <Text style={styles.uploadButtonText}>Save Record</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setUploadModalVisible(true)}
      >
        <Icon name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesList: {
    paddingVertical: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryItemSelected: {
    borderColor: '#00A9E0',
    backgroundColor: '#F0FDFA',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    marginLeft: 8,
  },
  categoryTextSelected: {
    color: '#00A9E0',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  localRecordCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recordInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recordDetails: {
    flex: 1,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  recordCategory: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  recordDescription: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 12,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileName: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 6,
    flex: 1,
  },
  fileMeta: {
    alignItems: 'flex-end',
  },
  fileSize: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  uploadDate: {
    fontSize: 12,
    color: '#94A3B8',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
  loadingMore: {
    padding: 16,
    alignItems: 'center',
  },
  loadingMoreText: {
    fontSize: 14,
    color: '#64748B',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00A9E0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalBody: {
    padding: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },
  fileSelectionSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 12,
  },
  fileSelectionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  fileSelectionButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  fileSelectionButtonText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    textAlign: 'center',
  },
  selectedFileContainer: {
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#00A9E0',
  },
  selectedFileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedFileTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filePreviewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  filePreviewIcon: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  fileType: {
    fontSize: 12,
    color: '#94A3B8',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryOptionSelected: {
    backgroundColor: '#00A9E0',
    borderColor: '#00A9E0',
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginLeft: 6,
  },
  categoryOptionTextSelected: {
    color: '#FFFFFF',
  },
  uploadNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    gap: 8,
  },
  uploadNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 16,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F1F5F9',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  uploadButton: {
    backgroundColor: '#00A9E0',
  },
  uploadButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default RecordsScreen;