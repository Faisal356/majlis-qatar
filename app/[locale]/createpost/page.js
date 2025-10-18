"use client";
import React, { useEffect, useRef, useState } from "react";
import PlusBlack from "@/components/icons/PlusBlack";
import Modal from "@/components/Modal/Modal";
import Image from "next/image";
import UploadDropdown from "@/components/common/UploadDropdown";
import CommunitySelect from "@/components/common/CommunitySelect";
import { useLocale, useTranslations } from "next-intl";
import InputField from "@/components/FormControls/InputField";
import TextArea from "@/components/FormControls/TextArea";
import Link from "next/link";
import Button from "@/components/common/Button";
import { getRelatedCommunities } from "@/services/CommunityService";
import { createPost } from "@/services/PostService";
import { toast } from "react-toastify";
import UploadProgressPost from "@/components/posts/UploadProgressPost";
import SaveDraftPost from "@/components/posts/SaveDraftPost";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Loader from "@/components/common/Loader";
import useGlobalStore from "@/store/useGlobalStore";
import { useRelatedCommunitiesPost } from "@/lib/queries/CommunityQueries";
import { useCreatePost, useUpdatePost } from "@/lib/mutations/PostMutations";
import RichTextEditor from "@/components/FormControls/Editor";
import useSocketStore from "@/store/useSocketStore";
import useFCMToken from "@/hooks/useFCMToken";
import { CloudCog } from "lucide-react";
import useNewPostSocket from "@/hooks/useNewPostSocket";
import { useRouter } from "next/navigation";
import { formatCompactNumber, formatFileSize } from "@/lib/utils";

/**
 * @typedef {Object} UploadItem
 * @property {number} id - Upload item ID
 * @property {string} name - File name
 * @property {string} type - File type (image/video/data)
 * @property {number} progress - Upload progress (0-100)
 * @property {string} status - Upload status (uploading/completed/error)
 * @property {number} size - File size in bytes
 */

/**
 * @typedef {Object} MediaFile
 * @property {string} id - Unique identifier
 * @property {File|null} file - File object (null for draft files)
 * @property {string} preview - Preview URL
 * @property {string} type - File type (image/video)
 * @property {boolean} isDraft - Whether this is from a draft
 * @property {string|null} originalPath - Original path for draft files
 * @property {string} fileName - File name
 * @property {number} fileSize - File size in bytes
 */

/**
 * Create Post Page Component
 * Handles post creation with multiple media upload support and file preview
 */
export default function CreatePost() {
  const t = useTranslations();
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const router = useRouter();
  const locale = useLocale();

  const {draftData:draft,emptyDraftData} = useGlobalStore();
  const isDraftMode = draft && Object.keys(draft).length > 0;
  // Hook to listen for new posts in real-time via socket


  // Form state with media as array
  const [formData, setFormData] = useState({
    community: "",
    title: "",
    tags: [],
    media: [], // Array of media file objects
    content: "", // Initially empty string, then becomes object with type and content
  });

  const [link,setLink] = useState({
    heading:"",
    url:""
  })

  // Multiple file preview states
  const [mediaFiles, setMediaFiles] = useState([]); // Separate state for file handling
  const [customTag, setCustomTag] = useState("");

  // UI state
  const [showDraftSaveModal, setShowDraftSaveModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  // Queries and mutations
  const { data, error, isLoading } = useRelatedCommunitiesPost();

  const createMutation = useCreatePost();
  const updateMutation = useUpdatePost();

  /**
   * Generates unique ID for media files
   * @returns {string} Unique ID
   */
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  /**
   * Creates a media file object from File
   * @param {File} file - File object
   * @param {string} type - File type (image/video)
   * @returns {MediaFile} Media file object
   */
  const createMediaFile = (file, type) => {
    return {
      id: generateId(),
      file: file,
      preview: URL.createObjectURL(file),
      type: type,
      isDraft: false,
      isReplacement: false,
      originalPath: null,
      replacedDraftId: null,
      fileName: file.name,
      fileSize: file.size,
      isMarkedForDeletion: false,
    };
  };

  /**
   * Creates a media file object from draft URL
   * @param {string} url - Draft file URL/path
   * @param {string} type - File type (image/video)
   * @returns {MediaFile} Media file object
   */
  const createDraftMediaFile = (url, type) => {
    // Handle different possible URL formats
    let fullUrl;
    if (url.startsWith("http")) {
      fullUrl = url;
    } else if (url.startsWith("/")) {
      fullUrl = `${process.env.NEXT_PUBLIC_POST_BASE_URL}${url}`;
    } else {
      fullUrl = `${process.env.NEXT_PUBLIC_POST_BASE_URL}/${url}`;
    }

    const fileName = url.split("/").pop() || `draft_${type}`;

    return {
      id: generateId(),
      file: null,
      preview: fullUrl,
      type: type,
      isDraft: true,
      isReplacement: false,
      originalPath: url,
      replacedDraftId: null,
      fileName: fileName,
      fileSize: 0,
      isMarkedForDeletion: false,
    };
  };

  /**
   * Updates formData.media array with current active media files
   */
  const updateFormDataMedia = (currentMediaFiles) => {
    const activeFiles = currentMediaFiles.filter(
      (mediaFile) => !mediaFile.isMarkedForDeletion
    );

    const mediaArray = activeFiles.map((mediaFile) => ({
      id: mediaFile.id,
      type: mediaFile.type,
      fileName: mediaFile.fileName,
      fileSize: mediaFile.fileSize,
      isDraft: mediaFile.isDraft || false,
      originalPath: mediaFile.originalPath || null,
      preview: mediaFile.preview,
      isReplacement: mediaFile.isReplacement || false,
      replacedDraftId: mediaFile.replacedDraftId || null,
    }));

    setFormData((prev) => ({
      ...prev,
      media: mediaArray,
    }));
  };

  /**
   * Updates body structure based on content and media
   */
  const updateBodyStructure = (content, currentMediaFiles) => {
    const activeFiles = currentMediaFiles.filter(
      (mediaFile) => !mediaFile.isMarkedForDeletion
    );
    const imageFiles = activeFiles.filter(
      (mediaFile) => mediaFile.type === "image"
    );
    const videoFiles = activeFiles.filter(
      (mediaFile) => mediaFile.type === "video"
    );

    let bodyType = "text";

    if (imageFiles.length > 0 && videoFiles.length > 0) {
      bodyType = "image_video";
    } else if (imageFiles.length > 0) {
      bodyType = "image_text";
    } else if (videoFiles.length > 0) {
      bodyType = "video";
    }

    const bodyObject = {
      type: bodyType,
      text: content || "",
    };

    setFormData((prev) => ({
      ...prev,
      content: bodyObject,
    }));
  };

  /**
   * Loads draft media files without converting to File objects initially
   * @param {Array} imagePaths - Array of image paths
   * @param {Array} videoPaths - Array of video paths
   */
  const loadDraftMedia = async (imagePaths = [], videoPaths = []) => {
    const draftMediaFiles = [];

    // Process images - keep as draft files initially
    for (const imagePath of imagePaths) {
      if (imagePath) {
        const mediaFile = createDraftMediaFile(imagePath, "image");
        draftMediaFiles.push(mediaFile);
      }
    }

    // Process videos - keep as draft files initially
    for (const videoPath of videoPaths) {
      if (videoPath) {
        const mediaFile = createDraftMediaFile(videoPath, "video");
        draftMediaFiles.push(mediaFile);
      }
    }

    setMediaFiles(draftMediaFiles);

    // Update form data media array and body structure for draft
    const draftContent = draft?.content?.text || "";
    updateFormDataMedia(draftMediaFiles);
    updateBodyStructure(draftContent, draftMediaFiles);
  };

  useFCMToken();

  // Load draft data
  useEffect(() => {
    if (draft) {
      const draftContent = draft?.content?.text || "";

      setFormData({
        community: draft?.communityId || "",
        title: draft?.title || "",
        tags: draft?.tags || [],
        media: [], // Will be updated by updateFormDataMedia
        content: draftContent, // Initially as string, will be converted to object
      });

      // Handle draft media files
      const draftImages = draft?.content?.images || [];
      const draftVideos = draft?.content?.video ? [draft.content.video] : [];

      if (draftImages.length > 0 || draftVideos.length > 0) {
        loadDraftMedia(draftImages, draftVideos);
      } else {
        // No media files, just update body structure
        updateBodyStructure(draftContent, []);
      }
    }
  }, [draft]);

  /**
   * Adds new media files to the collection
   * @param {FileList} files - Selected files
   */
  const addMediaFiles = (files) => {
    if (!files || files.length === 0) return;

    const newMediaFiles = [];
    const maxFiles = 10; // Set maximum number of files
    const activeFiles = mediaFiles.filter((f) => !f.isMarkedForDeletion);
    const currentCount = activeFiles.length;

    if (currentCount >= maxFiles) {
      toast.error(t("Main.MaxSizeFile"));
      return;
    }

    Array.from(files).forEach((file) => {
      if (currentCount + newMediaFiles.length >= maxFiles) {
        return;
      }

      let fileType;
      if (file.type.startsWith("image/")) {
        fileType = "image";
      } else if (file.type.startsWith("video/")) {
        fileType = "video";
      } else {
        toast.error(`${t("Main.InvalidFileType")} ${file.name}`);
        return;
      }

      // Check file size (e.g., 50MB limit)
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error(`${t("Main.TooLarge")} ${file.name}. ${t("Main.MaxSize")}`);
        return;
      }

      newMediaFiles.push(createMediaFile(file, fileType));
    });

    if (newMediaFiles.length > 0) {
      const updatedMediaFiles = [...mediaFiles, ...newMediaFiles];
      setMediaFiles(updatedMediaFiles);

      // Update form data media array and body structure
      const currentContent =
        typeof formData.content === "string"
          ? formData.content
          : formData.content.text;
      updateFormDataMedia(updatedMediaFiles);
      updateBodyStructure(currentContent, updatedMediaFiles);

      toast.success(`${newMediaFiles.length} ${t("Main.FileAdded")}.`);
    }
  };

  /**
   * Replaces a draft media file with a new file
   * @param {string} draftFileId - ID of the draft file to replace
   * @param {File} newFile - New file to replace with
   */
  const replaceDraftMediaFile = (draftFileId, newFile) => {
    const fileType = newFile.type.startsWith("image/") ? "image" : "video";

    // Check file size
    const maxSize = 50 * 1024 * 1024;
    if (newFile.size > maxSize) {
      toast.error(`${t("Main.TooLarge")} ${newFile.name}. ${t("Main.MaxSize")}`);
      return;
    }

    const replacementFile = {
      ...createMediaFile(newFile, fileType),
      isReplacement: true,
      replacedDraftId: draftFileId,
    };

    const updatedMediaFiles = mediaFiles.map((mediaFile) => {
      if (mediaFile.id === draftFileId) {
        // Mark original draft file for deletion
        return {
          ...mediaFile,
          isMarkedForDeletion: true,
        };
      }
      return mediaFile;
    });

    // Add the replacement file
    updatedMediaFiles.push(replacementFile);

    setMediaFiles(updatedMediaFiles);

    // Update form data media array and body structure
    const currentContent =
      typeof formData.content === "string"
        ? formData.content
        : formData.content.text;
    updateFormDataMedia(updatedMediaFiles);
    updateBodyStructure(currentContent, updatedMediaFiles);

    toast.success(t("Main.FileReplaced"));
  };

  /**
   * Removes a media file from the collection
   * @param {string} fileId - ID of the file to remove
   */
  const removeMediaFile = (fileId) => {
    const fileToRemove = mediaFiles.find((f) => f.id === fileId);

    // Clean up blob URL if applicable
    if (fileToRemove?.preview?.startsWith("blob:")) {
      URL.revokeObjectURL(fileToRemove.preview);
    }

    // Remove the file from the mediaFiles list
    const updatedMediaFiles = mediaFiles.filter(
      (mediaFile) => mediaFile.id !== fileId
    );
    setMediaFiles(updatedMediaFiles);

    // Update form data media array and body structure
    const currentContent =
      typeof formData.content === "string"
        ? formData.content
        : formData.content.text;
    const activeFiles = updatedMediaFiles; // already filtered
    updateFormDataMedia(activeFiles);
    updateBodyStructure(currentContent, activeFiles);
  };

  /**
   * Restores a draft file (unmarks for deletion)
   * @param {string} fileId - ID of the file to restore
   */
  const restoreDraftMediaFile = (fileId) => {
    const updatedMediaFiles = mediaFiles.map((mediaFile) => {
      if (mediaFile.id === fileId) {
        return {
          ...mediaFile,
          isMarkedForDeletion: false,
        };
      }
      return mediaFile;
    });

    setMediaFiles(updatedMediaFiles);

    // Update form data media array and body structure
    const currentContent =
      typeof formData.content === "string"
        ? formData.content
        : formData.content.text;
    updateFormDataMedia(updatedMediaFiles);
    updateBodyStructure(currentContent, updatedMediaFiles);
  };

  /**
   * Gets files of a specific type (excluding marked for deletion)
   * @param {string} type - File type (image/video)
   * @returns {Array} Filtered media files
   */
  const getMediaFilesByType = (type) => {
    return mediaFiles.filter(
      (mediaFile) => mediaFile.type === type && !mediaFile.isMarkedForDeletion
    );
  };

  /**
   * Gets all active media files (excluding marked for deletion)
   * @returns {Array} Active media files
   */
  const getActiveMediaFiles = () => {
    return mediaFiles.filter((mediaFile) => !mediaFile.isMarkedForDeletion);
  };

  // Cleanup preview URLs on component unmount
  useEffect(() => {
    return () => {
      mediaFiles.forEach((mediaFile) => {
        if (!mediaFile.isDraft && mediaFile.preview.startsWith("blob:")) {
          URL.revokeObjectURL(mediaFile.preview);
        }
      });
    };
  }, []);

  /**
   * Converts draft URL to File object when needed for upload
   * @param {string} imageUrl - Image URL
   * @returns {Promise<File|null>} File object or null
   */
  const convertUrlToFile = async (url) => {
    try {
      const response = await fetch(url, {
        mode: "cors", // needed for S3 access
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const buffer = await response.arrayBuffer();
      const filename = url.split("/").pop();
      const ext = filename?.split(".").pop()?.toLowerCase() || "jpg";

      const mimeType =
        ext === "mp4" ? "video/mp4" : `image/${ext === "jpg" ? "jpeg" : ext}`;

      return new File([buffer], filename, { type: mimeType });
    } catch (err) {
      console.error("❌ Error fetching file from S3:", err);
      return null;
    }
  };

  /**
   * Simulates upload progress for a file
   * @param {number} uploadId - ID of the upload item
   * @param {Function} onComplete - Callback when upload completes
   * @returns {number} Interval ID
   */
  const simulateUploadProgress = (uploadId, onComplete) => {
    const interval = setInterval(() => {
      setUploads((prev) =>
        prev.map((upload) => {
          if (upload.id === uploadId) {
            const newProgress = Math.min(
              upload.progress + Math.random() * 15 + 5,
              100
            );
            const isCompleted = newProgress >= 100;

            if (isCompleted) {
              clearInterval(interval);
              onComplete();
              return { ...upload, progress: 100 };
            }

            return { ...upload, progress: newProgress };
          }
          return upload;
        })
      );
    }, 300);
  };

  /**
   * Handles post creation with multiple file support and proper draft handling
   * @param {boolean} is_draft - Whether to save as draft
   * @param {Event} e - Form event
   */
  const handleCreatePost = async (is_draft, e) => {
    if (e?.preventDefault) e.preventDefault();

    if (!formData.title || !formData.community) {
      toast.error("Please enter a title and select a community.");
      return;
    }

    const activeMediaFiles = getActiveMediaFiles();
    const uploadItems = [];
    let uploadId = 1;

    uploadItems.push({
      id: uploadId++,
      name: "Post Data",
      type: "data",
      progress: 0,
      status: "uploading",
      size: JSON.stringify(formData).length,
    });

    activeMediaFiles.forEach((mediaFile) => {
      uploadItems.push({
        id: uploadId++,
        name: mediaFile.fileName,
        type: mediaFile.type,
        progress: 0,
        status: "uploading",
        size: mediaFile.fileSize,
      });
    });

    setUploads(uploadItems);
    setShowUploadModal(true);
    setIsUploading(true);

    const payload = new FormData();
    payload.append("title", formData.title);
    payload.append("communityId", formData.community);
    formData.tags.forEach((tag) => payload.append("tags", tag));

    const bodyContent =
      typeof formData.content === "string"
        ? {
          type: activeMediaFiles.length > 0 ? getBodyType(activeMediaFiles) : "text",
          text: formData.content,
        }
        : formData.content;

    payload.append("content", JSON.stringify(bodyContent));

    const filesToDelete = [];
    for (const mediaFile of activeMediaFiles) {
      if (mediaFile.file) {
        payload.append("media", mediaFile.file);
      } else if (
        mediaFile.isDraft &&
        mediaFile.originalPath &&
        !mediaFile.isMarkedForDeletion
      ) {
        try {
          const file = await convertUrlToFile(mediaFile.preview);
          if (file) {
            payload.append("media", file);
          }
        } catch (error) {
          console.error("Error converting draft file:", error);
        }
      }
    }

    const markedForDeletion = mediaFiles.filter(
      (f) => f.isMarkedForDeletion && f.isDraft && f.originalPath
    );
    markedForDeletion.forEach((file) => {
      filesToDelete.push(file.originalPath);
    });

    if (filesToDelete.length > 0) {
      payload.append("files_to_delete", JSON.stringify(filesToDelete));
    }

    payload.append("is_draft", is_draft);

    let completedUploads = 0;
    const totalUploads = uploadItems.length;
    const onUploadComplete = () => {
      completedUploads++;
    };

    uploadItems.forEach((item) => {
      simulateUploadProgress(item.id, onUploadComplete);
    });

    try {
      let response;
      if (isDraftMode) {
        response = await updateMutation.mutateAsync({
          data: payload,
          id: draft._id,
        });
      } else {
        response = await createMutation.mutateAsync(payload);
      }

      if (response?.status === "success") {

        setUploads((prev) =>
          prev.map((upload) => ({
            ...upload,
            progress: 100,
            status: "completed",
          }))
        );

        setFormData({
            community: "",
            title: "",
            tags: [],
            media: [],
            content: "",
          });
        setMediaFiles([]);
        emptyDraftData(null);

        router.push(`/${locale}`)

        toast.success(t("Main.CreatedPost"));

        if (!is_draft) {
          // Reset form
          mediaFiles.forEach((mediaFile) => {
            if (!mediaFile.isDraft && mediaFile.preview.startsWith("blob:")) {
              URL.revokeObjectURL(mediaFile.preview);
            }
          });
        }
      } else {
        setUploads((prev) =>
          prev.map((upload) => ({
            ...upload,
            status: upload.progress === 100 ? "completed" : "error",
          }))
        );
      }

      setIsUploading(false);
    } catch (err) {
      setUploads((prev) =>
        prev.map((upload) => ({
          ...upload,
          status: upload.progress === 100 ? "completed" : "error",
        }))
      );
      setIsUploading(false);
      toast.error(t("PopUp.FailedPost"));
    }
    finally{
        setShowUploadModal(false);
        setShowDraftSaveModal(false);
        setIsUploading(false);
    }
  };

  /**
   * Helper function to determine body type based on media files
   * @param {Array} mediaFiles - Array of media files
   * @returns {string} Body type
   */
  const getBodyType = (mediaFiles) => {
    const imageFiles = mediaFiles.filter((f) => f.type === "image");
    const videoFiles = mediaFiles.filter((f) => f.type === "video");

    if (imageFiles.length > 0 && videoFiles.length > 0) {
      return "image_video";
    } else if (imageFiles.length > 0) {
      return "image_text";
    } else if (videoFiles.length > 0) {
      return "video";
    }
    return "text";
  };

  /**
   * Handles adding a new tag
   * @param {KeyboardEvent} e - Keyboard event
   */
  const handleAddTag = (e) => {
    if (e.key === "Enter" && customTag.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(customTag.trim())) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, customTag.trim()],
        }));
      }
      setCustomTag("");
    }
  };

  /**
   * Removes a tag
   * @param {string} tagToRemove - Tag to remove
   */
  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  /**
   * Handles file selection
   * @param {string} type - File type (image/video)
   */
  const handleFileSelect = (type) => {
    const inputRef = type === "image" ? imageInputRef : videoInputRef;
    inputRef.current?.click();
  };

  /**
   * Handles file change and creates preview
   * @param {Event} e - Change event
   * @param {string} type - File type (image/video)
   */
  const handleFileChange = (e, type) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      // Filter files based on type
      const validFiles = Array.from(files).filter((file) => {
        const isValidImage = type === "image" && file.type.startsWith("image/");
        const isValidVideo = type === "video" && file.type.startsWith("video/");

        if (!isValidImage && !isValidVideo) {
          toast.error(`
            ${t("Main.InvalidFileType")} ${file.name}. ${t("Main.PleaseSelect")} ${type} ${t("Main.Files")}.`
          );
          return false;
        }
        return true;
      });

      if (validFiles.length > 0) {
        addMediaFiles(validFiles);
      }
    }

    // Clear the input to allow selecting the same files again
    e.target.value = "";
  };

  /**
   * Handles body content change
   * @param {Event} e - Input change event
   */
  const handleBodyContentChange = (e) => {
    const content = e.target.value;

    // Update body structure when content changes
    const activeFiles = getActiveMediaFiles();
    updateBodyStructure(content, activeFiles);
    updateFormDataMedia(activeFiles); // Also update media array
  };

  /**
   * Clears all media files
   */
  const clearAllMediaFiles = () => {
    // Mark all draft files for deletion, remove new files completely
    const updatedMediaFiles = mediaFiles
      .map((mediaFile) => {
        if (mediaFile.isDraft) {
          return {
            ...mediaFile,
            isMarkedForDeletion: true,
          };
        } else {
          // Clean up blob URL for new files
          if (mediaFile.preview.startsWith("blob:")) {
            URL.revokeObjectURL(mediaFile.preview);
          }
          return null; // Will be filtered out
        }
      })
      .filter(Boolean);

    setMediaFiles(updatedMediaFiles);

    // Reset media array and body structure
    const currentContent =
      typeof formData.content === "string"
        ? formData.content
        : formData.content.text;
    setFormData((prev) => ({
      ...prev,
      media: [],
    }));
    updateBodyStructure(currentContent, []);
  };

  // Helper function to get current body content
  const getCurrentBodyContent = () => {
    return typeof formData.content === "string"
      ? formData.content
      : formData.content.text || "";
  };

  // Determine button text and loading state
  // const getButtonText = () => {
  //   return t("Main.UpdatePost");
  // };

  // const getButtonLoadingState = () => {
  //   if (isDraftMode) {
  //     return updateMutation.isPending;
  //   }
  //   return createMutation.isPending;
  // };

const createLink = () => {
  const newLinkText = `${link.heading} -> ${link.url}`;

  const currentContent =
    typeof formData.content === "string"
      ? formData.content
      : formData.content.text || "";

  const updatedContent = currentContent
    ? currentContent + "\n" + newLinkText
    : newLinkText;

  const activeFiles = getActiveMediaFiles();
  updateBodyStructure(updatedContent, activeFiles);
  updateFormDataMedia(activeFiles);

  setLink({ heading: "", url: "" });
  setOpenLink(false);
};


  return (
    <div className="w-full mt-4 py-6">
      <div className="max-w-screen-lg mx-auto">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-lg text-black dark:text-white font-semibold">
              {t("Main.CreatePost")}
            </h1>
            <Link href="/" aria-label="Close">
              <Image
                className="cursor-pointer dark:invert brightness-0"
                src="/images/cross.svg"
                alt="Close"
                width={18}
                height={18}
              />
            </Link>
          </div>

          <CommunitySelect
            community={formData.community}
            setCommunity={(value) =>
              setFormData((prev) => ({ ...prev, community: value }))
            }
            data={data?.communities}
          />

          <InputField
            id="title"
            label={t("Main.Title")}
            required
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            type="text"
            borderRadius="rounded-[20px]"
            h="h-16"
            txtColor="bg-gray-300"
          />

          <div className="space-y-4">
            <h2 className="text-lg text-black dark:text-white font-semibold">
              {t("Main.Tags")}
            </h2>
            <div className="flex gap-2 flex-wrap">
              <div className="flex gap-2 flex-wrap">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 border border-rose-400 bg-pinklace dark:bg-[#313030] text-rosy px-3 py-1.5 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      aria-label={`Remove tag ${tag}`}
                      type="button"
                    >
                      <span className="cursor-pointer text-rosy dark:text-white">
                        &times;
                      </span>
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 bg-smok dark:bg-[#2C2C2C] border border-[#F4F4F4] dark:border-[#c7c7c7] px-3 py-1.5 rounded-full text-sm">
                <PlusBlack size={12} />
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder={t("Main.AddTags")}
                  className="bg-transparent w-42 h-8 dark:placeholder:text-white dark:bg-[#2C2C2C] focus:outline-none text-cloud dark:text-white placeholder:text-cloud"
                  aria-label="Add new tag"
                />
              </div>
            </div>
          </div>

          <RichTextEditor
            label={t("Main.Body")}
            placeholder={t("Main.Body")}
            value={getCurrentBodyContent()}
            onChange={handleBodyContentChange}
          />

          {/* Media Type Display */}
          {/* <div className="bg-gray-100 p-3 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Media Type:</strong> {formData?.media[0]}
        </p>
        <p className="text-sm text-gray-600">
          <strong>Body Type:</strong> {typeof formData.body === 'object' ? formData.body.type : 'string'}
        </p>
      </div> */}

          {/* Multiple File Preview Section */}
          {mediaFiles.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg text-black dark:text-white font-semibold">
                  {t("Main.MediaPreview")} ({formatCompactNumber(mediaFiles.length,locale)} {t("Main.Files")})
                </h3>
                <button
                  onClick={clearAllMediaFiles}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                  type="button"
                >
                  {t("Main.ClearAll")}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {mediaFiles.map((mediaFile) => (
                  <div key={mediaFile.id} className="relative group">
                    {mediaFile.type === "image" ? (
                      <div className="relative">
                        <Image
                          src={mediaFile.preview}
                          alt="Media preview"
                          width={200}
                          height={200}
                          className="object-cover rounded-lg border border-gray-300 w-full h-48"
                          onError={(e) => {
                            console.error(
                              "Image preview failed to load:",
                              mediaFile.preview
                            );
                          }}
                        />
                        <div className="absolute top-2 right-2 flex gap-1">
                          {mediaFile.isDraft && (
                            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                              {t("Main.Draft")}
                            </span>
                          )}
                          <button
                            id="image"
                            onClick={() => removeMediaFile(mediaFile.id)}
                            className="bg-red-500 cursor-pointer hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold transition-colors"
                            aria-label="Remove image"
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <span className="px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded">
                            {t("Main.Image")}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative">
                        <video
                          src={mediaFile.preview}
                          className="rounded-lg border border-gray-300 w-full h-48 object-cover"
                          controls
                        >
                          {t("Main.BrowserSupport")}
                        </video>
                        <div className="absolute top-2 right-2 flex gap-1">
                          {mediaFile.isDraft && (
                            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                              {t("Main.Video")}
                            </span>
                          )}
                          <button
                            id="video"
                            onClick={() => removeMediaFile(mediaFile.id)}
                            className="bg-red-500 cursor-pointer hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold transition-colors"
                            aria-label="Remove video"
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <span className="px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded">
                            {t("Main.Video")}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* File info */}
                    <div className="mt-2 text-xs text-gray-600 dark:text-white break-words">
                      <p className="truncate">
                        <strong>{t("Main.Name")}:</strong>{" "}
                        {mediaFile.file?.name ||
                          mediaFile.name ||
                          t("Main.Unnamed")}
                      </p>
<p>
  <strong>{t("Main.Size")}:</strong>{" "}
  {mediaFile.file
    ? formatFileSize(mediaFile.file.size, locale)
    : mediaFile.size
      ? formatFileSize(mediaFile.size, locale)
      : t("Main.Unknown")}
</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Hidden File Inputs */}
        <input
          type="file"
          accept="image/*"
          multiple
          ref={imageInputRef}
          onChange={(e) => handleFileChange(e, "image")}
          className="hidden"
        />

        <input
          type="file"
          accept="video/*"
          multiple
          ref={videoInputRef}
          onChange={(e) => handleFileChange(e, "video")}
          className="hidden"
        />

        <div className="flex flex-col lg:flex-row items-center justify-between mt-4">
          <div className="flex flex-nowrap flex-row gap-4 mt-4">
            <UploadDropdown
              buttonText={`${t('Main.UploadPhotos')} (${formatCompactNumber(getMediaFilesByType("image").length,locale)})`}
              buttonIcon="/images/upload.svg"
              options={[
                {
                  label: t("Main.SelectPhotosFromYourPC"),
                  icon: "/images/linkatch.svg",
                  onClick: () => handleFileSelect("image"),
                },
                {
                  label: t("Main.SelectPhotosFromDrive"),
                  icon: "/images/drive.svg",
                  onClick: () => alert("Connecting to Drive..."),
                },
              ]}
            />

            <UploadDropdown
              buttonText={`${t("Main.UploadVideos")} (${formatCompactNumber(getMediaFilesByType("video").length,locale)})`}
              buttonIcon="/images/youtube.svg"
              options={[
                {
                  label: t("Main.SelectVideosFromYourPC"),
                  icon: "/images/linkatch.svg",
                  onClick: () => handleFileSelect("video"),
                },
                {
                  label: t("Main.SelectVideosFromDrive"),
                  icon: "/images/drive.svg",
                  onClick: () => alert("Connecting to Drive..."),
                },
              ]}
            />

            <UploadDropdown
              buttonText={t("Main.CreatePoll")}
              buttonIcon="/images/pull.svg"
              poll={true}
              options={[
                {
                  label: "A1",
                  onClick: () => alert("Uploading from PC..."),
                },
                {
                  label: "A2",
                  onClick: () => alert("Connecting to Drive..."),
                },
                {
                  label: "A3",
                  onClick: () => alert("Connecting to Drive..."),
                },
              ]}
            />

            <button
              onClick={() => setOpenLink(true)}
              className="flex items-center text-sm text-liver dark:text-white border border-monsoon px-3 gap-2 rounded-lg py-2 cursor-pointer"
              aria-label="Attach a link"
              type="button"
            >
              <Image src="/images/link.svg" alt="Link" width={18} height={18} />
              <span className="hidden lg:block">{t("Main.AttachALink")}</span>
            </button>
          </div>

          <div className="flex justify-end gap-2 mt-6 p-2 border-sm">
            <Button
              onClick={() => setShowDraftSaveModal(true)}
              className="px-6 py-2 cursor-pointer rounded-full bg-harp font-normal diabled:bg-gary-200"
              aria-label="Save as draft"
              variant="secondary"
              disabled={!formData?.title || formData.title.length === 0 && !formData?.community || formData?.community.length === 0}
            >
              { updateMutation?.isPending ? <Loader />: isDraftMode ? t("Main.UpdateDraft"):t("Main.SaveDraft")}
            </Button>
            <Button
              onClick={(e) =>
                handleCreatePost(false,e)
              }
              variant="dark"
              disabled={!formData?.title || formData.title.length === 0 && !formData?.community || formData?.community.length === 0}
              aria-label="Publish post"
            >
              { createMutation?.isPending ? <Loader /> : t("Main.UpdatePost")}
            </Button>
          </div>
        </div>
      </div>

      <UploadProgressPost
        show={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        uploads={uploads}
        isUploading={isUploading}
      />

      {showDraftSaveModal && (
        <SaveDraftPost
          show={() => setShowDraftSaveModal(true)}
          onClose={() => setShowDraftSaveModal(false)}
          CreatePostHandler={handleCreatePost}
          isDraftMode={isDraftMode}
        />
      )}

      <Modal
        show={openLink}
        onClose={() => setOpenLink(false)}
        modalTitle={
          <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
            {t("Main.AddLink")}
          </h2>
        }
      >
        <div className="flex flex-col p-10 space-y-4">
          <InputField    
            id="text"
            label={t("Main.Text")}
            required
            value={link.heading}
            onChange={(e) =>
              setLink((prev) => ({ ...prev, heading: e.target.value }))
            }
            type="text"
            borderRadius="rounded-[20px]"
            h="h-11"
            txtColor="bg-gray-300"/>
          <InputField
                      id="link"
            label={t("Main.Link")}
            required
            value={link.url}
            onChange={(e) =>
              setLink((prev) => ({ ...prev, url: e.target.value }))
            }
            type="text"
            borderRadius="rounded-[20px]"
            h="h-11"
            txtColor="bg-gray-300"
          />
          <div className="flex  justify-center items-center gap-4 mt-6">
            <button
              onClick={() => setOpenLink(false)}
              type="button"
              className="px-6 py-2 cursor-pointer rounded-full bg-harp font-normal dark:text-black transition"
              aria-label="Cancel"
            >
              {t("Main.Cancel")}
            </button>
            <button
              onClick={createLink}
              type="button"
              className="px-6 py-2 rounded-full bg-berry text-white font-normal hover:text-whit transition"
              aria-label="Save link"
            >
              {t("Main.Save")}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
