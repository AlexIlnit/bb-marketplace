import { categoryCharacteristics } from "../../data/categoryCharacteristics";
import { carData } from "../../data/carData";
import { truckData } from "../../data/truckData";
import { motoData } from "../../data/motoData";
import { phoneData } from "../../data/phoneData";
import { tabletData } from "../../data/tabletData";
import { laptopData } from "../../data/laptopData";
import { photoVideoData } from "../../data/photoVideoData";
import { tvData } from "../../data/tvData";
import { computerData } from "../../data/computerData";
import { audioData } from "../../data/audioData";
import { homeApplianceData } from "../../data/homeApplianceData";

const vehicleFieldMap = {
  "passenger-cars": {
    brand: "brand",
    model: "model",
    data: carData,
  },
  trucks: {
    brand: "brand",
    model: "model",
    data: truckData,
  },
  motorcycles: {
    brand: "brand",
    model: "model",
    data: motoData,
  },
  phones: {
    brand: "brand",
    model: "model",
    data: phoneData,
  },
  tablets: {
    brand: "brand",
    model: "model",
    data: tabletData,
  },
  laptops: {
    brand: "brand",
    model: "model",
    data: laptopData,
  },
  tv: {
    brand: "brand",
    model: "model",
    data: tvData,
  },
  computers: {
    brand: "brand",
    model: "model",
    data: computerData,
  },
  "auto-accessories": {
    brand: "carBrand",
    model: "carModel",
    data: carData,
  },
};

const partsVehicleData = {
  passenger: carData,
  truck: truckData,
};

export default function useListingCharacteristics({
  selectedCategory,
  characteristics,
  setCharacteristics,
}) {
  const slug = selectedCategory?.slug;

  const characteristicConfig = slug
    ? categoryCharacteristics[slug]
    : null;

  const isHomeApplianceCategory = slug === "home-appliances";
  const isPhotoVideoCategory = slug === "photo-video";
  const isAudioCategory = slug === "audio";
  const isPartsCategory = slug === "auto-parts";

  const vehicleFields = vehicleFieldMap[slug];

  const selectedApplianceType = characteristics.applianceType || "";
  const selectedApplianceBrand = characteristics.brand || "";

  const applianceTypeData = isHomeApplianceCategory
    ? homeApplianceData[selectedApplianceType] || {}
    : {};

  const applianceBrands = Object.keys(applianceTypeData);

  const applianceModels =
    selectedApplianceBrand && isHomeApplianceCategory
      ? applianceTypeData[selectedApplianceBrand] || []
      : [];

  const selectedPhotoVideoType = characteristics.photoVideoType || "";
  const selectedPhotoVideoBrand = characteristics.brand || "";

  const photoVideoBrands = selectedPhotoVideoType
    ? Object.keys(photoVideoData[selectedPhotoVideoType] || {})
    : [];

  const photoVideoModels =
    selectedPhotoVideoType && selectedPhotoVideoBrand
      ? photoVideoData[selectedPhotoVideoType]?.[selectedPhotoVideoBrand] || []
      : [];

  const selectedAudioType = characteristics.audioType || "";
  const selectedAudioBrand = characteristics.brand || "";

  const audioTypeData = isAudioCategory
    ? audioData[selectedAudioType] || {}
    : {};

  const audioBrands = Object.keys(audioTypeData);

  const audioModels =
    selectedAudioBrand && isAudioCategory
      ? audioTypeData[selectedAudioBrand] || []
      : [];

  const selectedVehicleType = characteristics.vehicleType || "";

  const vehicleData = partsVehicleData[selectedVehicleType] || {};

  const selectedPartsBrand = characteristics.carBrand || "";

  const partsModels = selectedPartsBrand
    ? vehicleData[selectedPartsBrand] || []
    : [];

  const selectedVehicleBrand = vehicleFields
    ? characteristics[vehicleFields.brand] || ""
    : "";

  const vehicleModels =
    vehicleFields && selectedVehicleBrand
      ? vehicleFields.data[selectedVehicleBrand] || []
      : [];

 const handleCharacteristicChange = (nameOrEvent, value) => {
  // Поддерживаем оба варианта:
  // handleCharacteristicChange(event)
  // handleCharacteristicChange(name, value)

  if (nameOrEvent?.target) {
    const { name, value: inputValue } = nameOrEvent.target;

    setCharacteristics((prev) => ({
      ...prev,
      [name]: inputValue,
    }));

    return;
  }

  setCharacteristics((prev) => ({
    ...prev,
    [nameOrEvent]: value,
  }));
};

  const getFieldOptions = (field) => {
    let options = field.options || [];

    if (isHomeApplianceCategory) {
      if (field.name === "applianceType") {
        options = Object.keys(homeApplianceData);
      } else if (field.name === "brand") {
        options = applianceBrands;
      } else if (field.name === "model") {
        options = applianceModels;
      }
    }

    if (isPhotoVideoCategory) {
      if (field.name === "photoVideoType") {
        options = Object.keys(photoVideoData);
      } else if (field.name === "brand") {
        options = photoVideoBrands;
      } else if (field.name === "model") {
        options = photoVideoModels;
      }
    }

    if (isAudioCategory) {
      if (field.name === "audioType") {
        options = Object.keys(audioData);
      } else if (field.name === "brand") {
        options = audioBrands;
      } else if (field.name === "model") {
        options = audioModels;
      }
    }

    if (isPartsCategory) {
      if (field.name === "carBrand") {
        options = Object.keys(vehicleData);
      } else if (field.name === "carModel") {
        options = partsModels;
      }
    }

    if (vehicleFields) {
      if (field.name === vehicleFields.brand) {
        options = Object.keys(vehicleFields.data);
      } else if (field.name === vehicleFields.model) {
        options = vehicleModels;
      }
    }

    return options;
  };

  const isFieldDisabled = (field) => {
    if (isPartsCategory) {
      if (field.name === "carBrand" && !selectedVehicleType) return true;
      if (field.name === "carModel" && !selectedPartsBrand) return true;
    }

    if (vehicleFields && field.name === vehicleFields.model) {
      return !selectedVehicleBrand;
    }

    if (isPhotoVideoCategory) {
      if (field.name === "brand" && !selectedPhotoVideoType) return true;
      if (field.name === "model" && !selectedPhotoVideoBrand) return true;
    }

    if (isAudioCategory) {
      if (field.name === "brand" && !selectedAudioType) return true;
      if (field.name === "model" && !selectedAudioBrand) return true;
    }

    if (isHomeApplianceCategory) {
      if (field.name === "brand" && !selectedApplianceType) return true;
      if (field.name === "model" && !selectedApplianceBrand) return true;
    }

    return false;
  };

  const getFieldPlaceholder = (field) => {
    if (isPartsCategory && field.name === "carBrand" && !selectedVehicleType) {
      return "Сначала выберите тип автомобиля";
    }

    if (isPartsCategory && field.name === "carModel" && !selectedPartsBrand) {
      return "Сначала выберите марку";
    }

    if (vehicleFields && field.name === vehicleFields.model && !selectedVehicleBrand) {
      return "Сначала выберите марку";
    }

    if (isPhotoVideoCategory && field.name === "brand" && !selectedPhotoVideoType) {
      return "Сначала выберите тип техники";
    }

    if (isPhotoVideoCategory && field.name === "model" && !selectedPhotoVideoBrand) {
      return "Сначала выберите бренд";
    }

    if (isAudioCategory && field.name === "brand" && !selectedAudioType) {
      return "Сначала выберите тип техники";
    }

    if (isAudioCategory && field.name === "model" && !selectedAudioBrand) {
      return "Сначала выберите бренд";
    }

    if (isHomeApplianceCategory && field.name === "brand" && !selectedApplianceType) {
      return "Сначала выберите тип техники";
    }

    if (isHomeApplianceCategory && field.name === "model" && !selectedApplianceBrand) {
      return "Сначала выберите бренд";
    }

    return `Выберите ${field.label.toLowerCase()}`;
  };

  const validateRequiredCharacteristics = () => {
    if (!characteristicConfig) return null;

    return (
      characteristicConfig.fields.find((field) => {
        if (!field.required) return false;

        const value = characteristics[field.name];

        return (
          value === undefined ||
          value === null ||
          String(value).trim() === ""
        );
      }) || null
    );
  };

  return {
    characteristicConfig,
    hasCharacteristics: Boolean(characteristicConfig),
    handleCharacteristicChange,
    getFieldOptions,
    isFieldDisabled,
    getFieldPlaceholder,
    validateRequiredCharacteristics,
  };
}
