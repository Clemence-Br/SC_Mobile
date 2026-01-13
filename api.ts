import { InterestPoint, InterestPointForUpload, Geometry, SecurityMeasure, Team, Project } from "./types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";
import { formatSecurityMeasures } from "./utils";

const formatDataForUpload = async (
  interestPoints: InterestPoint[]
): Promise<InterestPointForUpload[]> => {
  const formattedPoints = await Promise.all(
    interestPoints.map(async (point: InterestPoint) => {
      const imagesBase64: string[] = [];
      if (point.images && point.images.length > 0) {
        const imagesPromises = point.images.map(async (imageUri: string) => {
          try {
            const file = new File(imageUri);
            if (file.exists) {
              console.log("Image file exists:", imageUri);
              const base64Data = await file.base64();
              imagesBase64.push("data:image/jpeg;base64," + base64Data);
            } else {
              console.warn("File does not exist:", imageUri);
            }
          } catch (e) {
            console.error(
              `Error reading image file at ${imageUri} for interest point ${point.id}:`,
              e
            );
          }
        });
        await Promise.all(imagesPromises);
      }
      console.log(`Formatted point ${point.id} with ${imagesBase64.length} images.`);
      return {
        posX: point.lat,
        posY: point.lng,
        title: point.title,
        comment: point.comment,
        imagesBase64
      };
    })
  );
  return formattedPoints;
};

export const getInterestPoints = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem("interestPoints");
    const jsonParse = jsonValue != null ? JSON.parse(jsonValue) : [];
    return jsonParse as InterestPoint[];
  } catch (e) {
    console.error("Error reading interest points from storage", e);
    return null;
  }
};

export const setInterestPoints = async (points: InterestPoint[]) => {
  try {
    const jsonValue = JSON.stringify(points);
    await AsyncStorage.setItem("interestPoints", jsonValue);
  } catch (e) {
    console.error("Error saving interest points to storage", e);
  }
};

export const saveInterestPoint = async (point: InterestPoint) => {
  try {
    const existingPoints = (await getInterestPoints()) || [];
    const securityMeasures = (await getSecurityMeasures()) || [];
    const order = securityMeasures.length + existingPoints.length + 1;
    const pointWithId = { ...point, id: Crypto.randomUUID(), order };
    existingPoints.push(pointWithId);
    await setInterestPoints(existingPoints);
  } catch (e) {
    console.error("Error saving interest point to storage", e);
  }
};

const testImportService = async (
  ip: string,
  port: number,
  timeoutMs: number = 3000
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    console.log(`Testing import service at http://${ip}:${port}/test`);
    const response = await fetch(`http://${ip}:${port}/test`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return false;
    const data = await response.text();
    return data === "stras_code_test_ok";
  } catch (error: any) {
    return false;
  }
};

export const testImportList = async (
  ipAddresses: string[],
  port: number
): Promise<string | null> => {
  for (const ip of ipAddresses) {
    try {
      const isCorrect = await testImportService(ip, port);
      if (isCorrect) {
        console.log(`Import service found at http://${ip}:${port}`);
        return `http://${ip}:${port}`;
      }
    } catch (e) {
      // ignore and continue with next IP
    }
  }
  return null;
};

export const sendInterestPoints = async (
  baseUrl: string,
  projetctId: string,
  interestPoints: InterestPoint[]
): Promise<boolean> => {
  try {
    console.log(`Sending interest points to ${baseUrl}/push/${projetctId}`);
    const formattedData = await formatDataForUpload(interestPoints);
    const response = await fetch(`${baseUrl}/push/${projetctId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formattedData),
    });

    if (response.ok) {
      // Clear local interest points after successful upload
      await AsyncStorage.clear();
    }
    return response.ok;
  } catch (e) {
    console.error("Error sending interest points:", e);
    return false;
  }
};

export const getProjectData = async (
  baseUrl: string,
  projetctId: string,
): Promise<boolean> => {
  try {
    // Clear exitsting data before receiving new data
    await AsyncStorage.clear();
    console.log(`Receiving project data from ${baseUrl}/pull/project/${projetctId}`);
    const response = await fetch(`${baseUrl}/pull/project/${projetctId}`);
    
    if (!response.ok) {
      return false;
    }

    const data = await response.json();

    await AsyncStorage.setItem("geometries", JSON.stringify(data.geometries));
    
    await AsyncStorage.setItem("project", JSON.stringify({id: data.id, name: data.name, beginsAt: data.beginsAt, endsAt: data.endsAt}));
    return true;
  } catch (e) {
    console.error("Error receiving project data:", e);
    return true;
  }
};

export const deleteInterestPoints = async (pointId: string) => {
  try {
    const existingPoints = (await getInterestPoints()) || [];
    const filteredPoints = existingPoints.filter(
      (point) => point.id !== pointId
    );
    // Reorder remaining points
    const reorderedPoints = filteredPoints.map((point, index) => ({
      ...point,
      order: index + 1,
    }));
    await setInterestPoints(reorderedPoints);
  } catch (e) {
    console.error("Error deleting interest point from storage", e);
  }
};

export const getProjectGeometry = async (): Promise<Geometry[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem("geometries");
    const jsonParse = jsonValue != null ? JSON.parse(jsonValue) : [];
    return jsonParse as Geometry[];
  } catch (e) {
    console.error("Error reading project geometry from storage", e);
    return [];
  }
};

export const setSecurityMeasures = async (measures: SecurityMeasure[]) => {
  try {
    const jsonValue = JSON.stringify(measures);
    await AsyncStorage.setItem("securityMeasures", jsonValue);
  } catch (e) {
    console.error("Error saving security measures to storage", e);
  }
};

export const getSecurityMeasures = async (): Promise<SecurityMeasure[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem("securityMeasures");
    const securityMeasures = jsonValue != null ? JSON.parse(jsonValue) : [];
    return securityMeasures as SecurityMeasure[];
  } catch (e) {
    console.error("Error reading security measures from storage", e);
    return [];
  }
}

export const getSecurityMeasureById = async (measureId: string): Promise<SecurityMeasure | null> => {
  try {
    const existingMeasures = (await getSecurityMeasures()) || [];
    const measure = existingMeasures.find((measure) => measure.id === measureId);
    return measure || null;
  } catch (e) {
    console.error("Error reading security measure from storage", e);
    return null;
  }
}

export const reOrderMarkersAfterDelete = async (deletedOrder?: number) => {
  try {
    const existingPoints = (await getInterestPoints()) || [];
    const existingSecurityMeasures = (await getSecurityMeasures()) || [];

    if (deletedOrder === undefined) {
      if(existingPoints.length === 0) {
        // No interest points to reorder, Only security measures
        const reorderedSecurityMeasures = existingSecurityMeasures.map((measure, index) => ({
          ...measure,
          order: index + 1,
        }));
        await setSecurityMeasures(reorderedSecurityMeasures);
        return;
      }
      return;
    }

    const reorderedPoints = existingPoints.map((point) => {
      if (point.order > deletedOrder) {
        return {
          ...point,
          order: point.order - 1,
        };
      }
      return point;
    });

    await setInterestPoints(reorderedPoints);

    const reorderedSecurityMeasures = existingSecurityMeasures.map((measure) => {
      if (measure.order > deletedOrder) {
        return {
          ...measure,
          order: measure.order - 1,
        };
      }
      return measure;
    });

    await setSecurityMeasures(reorderedSecurityMeasures);
  } catch (e) {
    console.error("Error reordering interest points after deletion", e);
  }
}

export const getProject = async (): Promise<Project | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem("project");
    const project = jsonValue != null ? JSON.parse(jsonValue) : null;
    return project as Project;
  } catch (e) {
    console.error("Error reading security measures from storage", e);
    return null;
  }
}

export const getTeamSchedule = async (
  baseUrl: string,
  teamId: string,
): Promise<boolean> => {
  try {
    await AsyncStorage.clear();

    console.log(`Receiving team schedule data from ${baseUrl}/pull/team/${teamId}`);
    const response = await fetch(`${baseUrl}/pull/team/${teamId}`);
    
    if (!response.ok) {
      return false;
    }

    const data = await response.json();
     
    await AsyncStorage.setItem("securityMeasures", JSON.stringify(formatSecurityMeasures(data.measures)));
    
    await AsyncStorage.setItem("project", JSON.stringify({id: data.project.id, name: data.project.name, beginsAt: data.project.beginsAt, endsAt: data.project.endsAt}));
    return true;
  } catch (e) {
    console.error("Error receiving project data:", e);
    return true;
  }
};

export const updateCompleteMeasure = async (measureId: string, mode: 'install' | 'uninstall', complete: boolean) => {
  try {
    const existingMeasures = (await getSecurityMeasures()) || [];
    const updatedMeasures = existingMeasures.map((measure) => {
      if (measure.id === measureId) {
        if (mode === 'install') {
          return { ...measure, installComplete: complete };
        } else {
          return { ...measure, uninstallComplete: complete };
        }
      }
      return measure;
    });
    await setSecurityMeasures(updatedMeasures);
  } catch (e) {
    console.error("Error updating complete status of security measure", e);
  }
};
