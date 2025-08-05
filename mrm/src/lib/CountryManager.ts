/**
 * Interface representing a country object
 */
import CountryList from '@/data/countries.json';
interface Country {
    code: string;
    name: string;
  }
  
  /**
   * Class to manage country data with various utility functions
   */
  class CountryManager {
    private countries: Country[];
  
    /**
     * Initialize the CountryManager with country data
     * @param countryData - Array of country objects or JSON string
     */
    constructor(countryData: Country[] | string) {
      if (typeof countryData === 'string') {
        try {
          this.countries = JSON.parse(countryData);
        } catch (error) {
          console.error('Error parsing country data:', error);
          this.countries = [];
        }
      } else {
        this.countries = countryData;
      }
    }
  
    /**
     * Get all countries
     * @returns Array of all country objects
     */
    getAllCountries(): Country[] {
      return [...this.countries];
    }
  
    /**
     * Get a country by its code
     * @param code - The country code (e.g., 'US', 'GB')
     * @returns Country object or undefined if not found
     */
    getCountryByCode(code: string): Country | undefined {
      return this.countries.find(
        (country) => country.code.toLowerCase() === code.toLowerCase()
      );
    }
  
    /**
     * Get a country by its name (exact match)
     * @param name - The country name
     * @returns Country object or undefined if not found
     */
    getCountryByName(name: string): Country | undefined {
      return this.countries.find(
        (country) => country.name.toLowerCase() === name.toLowerCase()
      );
    }
  
    /**
     * Search countries by name (partial match)
     * @param searchTerm - The search term to look for in country names
     * @returns Array of matching country objects
     */
    searchCountriesByName(searchTerm: string): Country[] {
      const term = searchTerm.toLowerCase();
      return this.countries.filter((country) =>
        country.name.toLowerCase().includes(term)
      );
    }
  
    /**
     * Get countries by continent or region
     * Note: This is a basic implementation and would need a more comprehensive
     * dataset that includes continent/region information
     * @param region - The continent or region name
     * @returns Array of countries in the specified region
     */
    getCountriesByRegion(region: string): Country[] {
      // This is a simplified example - a real implementation would need
      // additional data with region information
      const regionMap: { [key: string]: string[] } = {
        'europe': ['AL', 'AD', 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'MC', 'NL', 'NO', 'PL', 'PT', 'RO', 'SM', 'RS', 'SK', 'SI', 'ES', 'SE', 'CH', 'GB', 'VA'],
        'north america': ['CA', 'MX', 'US'],
        'asia': ['AF', 'AM', 'AZ', 'BH', 'BD', 'BT', 'BN', 'KH', 'CN', 'CY', 'GE', 'IN', 'ID', 'IR', 'IQ', 'IL', 'JP', 'JO', 'KZ', 'KW', 'KG', 'LA', 'LB', 'MY', 'MV', 'MN', 'MM', 'NP', 'KP', 'OM', 'PK', 'PS', 'PH', 'QA', 'SA', 'SG', 'KR', 'LK', 'SY', 'TW', 'TJ', 'TH', 'TR', 'TM', 'AE', 'UZ', 'VN', 'YE'],
        // Add more regions as needed
      };
  
      const regionCodes = regionMap[region.toLowerCase()] || [];
      return this.countries.filter((country) => 
        regionCodes.includes(country.code)
      );
    }
  
    /**
     * Sort countries by name
     * @param order - The sort order ('asc' for ascending, 'desc' for descending)
     * @returns Sorted array of country objects
     */
    getCountriesSortedByName(order: 'asc' | 'desc' = 'asc'): Country[] {
      return [...this.countries].sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);
        return order === 'asc' ? comparison : -comparison;
      });
    }
  
    /**
     * Get a random country
     * @returns A random country object
     */
    getRandomCountry(): Country | undefined {
      if (this.countries.length === 0) return undefined;
      const randomIndex = Math.floor(Math.random() * this.countries.length);
      return this.countries[randomIndex];
    }
  
    /**
     * Check if a country code is valid
     * @param code - The country code to validate
     * @returns Boolean indicating if the country code exists
     */
    isValidCountryCode(code: string): boolean {
      return this.countries.some(
        (country) => country.code.toLowerCase() === code.toLowerCase()
      );
    }
  
    /**
     * Get total number of countries
     * @returns The total count of countries
     */
    getCountryCount(): number {
      return this.countries.length;
    }
  }
  
  // Example usage
  const countryDataExample = [
    { "code": "US", "name": "United States of America" },
    { "code": "CA", "name": "Canada" },
    { "code": "MX", "name": "Mexico" }
  ];
  
  // Initialize with array of country objects
  const manager1 = new CountryManager(countryDataExample);
  console.log(manager1.getAllCountries());
  console.log(manager1.getCountryByCode('US'));
  
  // Initialize with JSON string
  // const jsonData = JSON.stringify(countryDataExample);
  const manager2 = new CountryManager(CountryList);
  console.log(manager2.searchCountriesByName('united'));
  
  export { CountryManager };
  export type { Country };