package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.AddressRequest;
import com.luxwatch.luxwatch_backend.dto.AddressResponse;
import com.luxwatch.luxwatch_backend.entity.Address;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.AddressRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressResponse addAddress(AddressRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = new Address();

        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setMobileNumber(request.getMobileNumber());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPincode(request.getPincode());
        address.setAddressType(
                Address.AddressType.valueOf(
                        request.getAddressType().toUpperCase()
                )
        );

        if (addressRepository.findByUser(user).isEmpty()) {
            address.setDefaultAddress(true);
        }

        Address savedAddress = addressRepository.save(address);

        return new AddressResponse(
                savedAddress.getId(),
                savedAddress.getFullName(),
                savedAddress.getMobileNumber(),
                savedAddress.getAddressLine(),
                savedAddress.getCity(),
                savedAddress.getState(),
                savedAddress.getCountry(),
                savedAddress.getPincode(),
                savedAddress.getAddressType().name(),
                savedAddress.getDefaultAddress()
        );
    }

    public List<AddressResponse> getAllAddresses() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        List<Address> addresses = addressRepository.findByUser(user);

        return addresses.stream()
                .map(address -> new AddressResponse(
                        address.getId(),
                        address.getFullName(),
                        address.getMobileNumber(),
                        address.getAddressLine(),
                        address.getCity(),
                        address.getState(),
                        address.getCountry(),
                        address.getPincode(),
                        address.getAddressType().name(),
                        address.getDefaultAddress()
                ))
                .toList();
    }

    public AddressResponse getAddressById(Long addressId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        return new AddressResponse(
                address.getId(),
                address.getFullName(),
                address.getMobileNumber(),
                address.getAddressLine(),
                address.getCity(),
                address.getState(),
                address.getCountry(),
                address.getPincode(),
                address.getAddressType().name(),
                address.getDefaultAddress()
        );
    }
    public AddressResponse updateAddress(Long addressId,
                                         AddressRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        address.setFullName(request.getFullName());
        address.setMobileNumber(request.getMobileNumber());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPincode(request.getPincode());
        address.setAddressType(
                Address.AddressType.valueOf(
                        request.getAddressType().toUpperCase()
                )
        );

        Address updatedAddress = addressRepository.save(address);

        return new AddressResponse(
                updatedAddress.getId(),
                updatedAddress.getFullName(),
                updatedAddress.getMobileNumber(),
                updatedAddress.getAddressLine(),
                updatedAddress.getCity(),
                updatedAddress.getState(),
                updatedAddress.getCountry(),
                updatedAddress.getPincode(),
                updatedAddress.getAddressType().name(),
                updatedAddress.getDefaultAddress()
        );
    }

    public void deleteAddress(Long addressId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        addressRepository.delete(address);
    }

    public AddressResponse setDefaultAddress(Long addressId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        List<Address> addresses = addressRepository.findByUser(user);

        for (Address addr : addresses) {
            addr.setDefaultAddress(false);
        }

        addressRepository.saveAll(addresses);

        address.setDefaultAddress(true);

        Address updatedAddress = addressRepository.save(address);

        return new AddressResponse(
                updatedAddress.getId(),
                updatedAddress.getFullName(),
                updatedAddress.getMobileNumber(),
                updatedAddress.getAddressLine(),
                updatedAddress.getCity(),
                updatedAddress.getState(),
                updatedAddress.getCountry(),
                updatedAddress.getPincode(),
                updatedAddress.getAddressType().name(),
                updatedAddress.getDefaultAddress()
        );
    }
}